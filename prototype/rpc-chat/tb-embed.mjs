// Host side of terminal-browser's embed protocol (PixelGUI): the chat owns the terminal, the child renders the page.
// Child → host: JSON lines on a unix socket (`join`, `frame` with a /dev/shm name, `title`). Host → child: `init`, `size`,
// `key`, `mouse`, `focus`. Frames are read from shared memory and handed to the caller as raw RGBA; nothing runs until open().
import net from "node:net";
import { spawn } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, openSync, readSync, closeSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const SHM = "/dev/shm";

/** Reads `w*h*4` bytes of a child frame; undefined when the segment is gone (the child already recycled it). */
export const readShmFrame = (name, w, h, dir = SHM) => {
	const need = w * h * 4;
	let fd;
	try {
		fd = openSync(join(dir, String(name).replace(/^\/+/, "")), "r");
		const buf = Buffer.allocUnsafe(need);
		return readSync(fd, buf, 0, need, 0) === need ? buf : undefined;
	} catch {
		return undefined;
	} finally {
		if (fd !== undefined) try { closeSync(fd); } catch {}
	}
};

/**
 * Starts the child and serves the socket. `geometry()` returns the current column size
 * `{cols, rows, width, height, cell: [w, h]}`; callbacks: onFrame({w,h,rgba,n}), onTitle(text), onExit(code).
 */
export function openEmbed({ command = ["terminal-browser", "open"], url, geometry, onFrame, onTitle, onExit, shmDir, env = process.env }) {
	const dir = mkdtempSync(join(tmpdir(), "pi-tb-"));
	const sock = join(dir, "embed.sock");
	let conn, closed = false, buf = "", child, pane, lastGen = -1;
	const send = (m) => { try { conn?.write(JSON.stringify(m) + "\n"); } catch {} };
	const geo = () => { const g = geometry(); return { cols: g.cols, rows: g.rows, width: g.width, height: g.height, cell: g.cell }; };
	const server = net.createServer((c) => {
		conn = c;
		c.on("data", (d) => {
			buf += d;
			let i;
			while ((i = buf.indexOf("\n")) >= 0) {
				const line = buf.slice(0, i);
				buf = buf.slice(i + 1);
				let m;
				try { m = JSON.parse(line); } catch { continue; }
				if (m.type === "join") { pane = m.pane; send({ type: "init", ...geo(), transport: "host", focused: true }); }
				else if (m.type === "frame" && m.shm && m.generation !== lastGen) {
					lastGen = m.generation;
					const rgba = readShmFrame(m.shm, m.width, m.height, shmDir);
					if (rgba) onFrame?.({ w: m.width, h: m.height, rgba, n: m.generation });
				} else if (m.type === "title") onTitle?.(String(m.text ?? ""));
			}
		});
		c.on("error", () => {});
	});
	server.listen(sock, () => {
		child = spawn(command[0], [...command.slice(1), ...(url ? [url] : [])], { env: { ...env, PIXEL_EMBED: sock, PIXEL_TTY: "/dev/null" }, stdio: "ignore" });
		child.on("error", () => close(-1));
		child.on("exit", (code) => close(code ?? 0));
	});
	function close(code) {
		if (closed) return;
		closed = true;
		try { child?.kill(); } catch {}
		try { conn?.destroy(); } catch {}
		try { server.close(); } catch {}
		try { rmSync(dir, { recursive: true, force: true }); } catch {}
		onExit?.(code);
	}
	return {
		get pane() { return pane; },
		resize: () => send({ type: "size", ...geo() }),
		focus: (on) => send({ type: "focus", focused: !!on }),
		key: (key, text, mods = {}) => send({ type: "key", key, ...(text !== undefined ? { text } : {}), kind: "press", mods: { shift: false, alt: false, ctrl: false, super: false, ...mods } }),
		mouse: (kind, button, x, y, mods = {}) => send({ type: "mouse", kind, button, mods: { shift: false, alt: false, ctrl: false, super: false, ...mods }, x, y }),
		close: () => close(0),
	};
}
