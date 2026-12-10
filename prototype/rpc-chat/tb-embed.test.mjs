import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { openEmbed, readShmFrame } from "./tb-embed.mjs";

import { fileURLToPath } from "node:url";
const child = fileURLToPath(new URL("./fake/tb-child.mjs", import.meta.url));
const geometry = () => ({ cols: 40, rows: 10, width: 400, height: 200, cell: [10, 20] });

test("readShmFrame: reads w*h*4 bytes, undefined when missing or short", () => {
	const dir = mkdtempSync(join(tmpdir(), "shm-"));
	writeFileSync(join(dir, "a"), Buffer.alloc(8, 7));
	assert.equal(readShmFrame("a", 2, 1, dir)?.length, 8);
	assert.equal(readShmFrame("a", 4, 4, dir), undefined);
	assert.equal(readShmFrame("none", 1, 1, dir), undefined);
	rmSync(dir, { recursive: true });
});

test("openEmbed: init with geometry, frame as RGBA, title, key and size go to the child, exit closes", async () => {
	const shm = mkdtempSync(join(tmpdir(), "shm-"));
	const titles = [], frames = [];
	let exited;
	const done = new Promise((r) => (exited = r));
	const e = openEmbed({
		command: ["node", child], geometry, shmDir: shm, env: { ...process.env, FAKE_SHM: shm },
		onFrame: (f) => frames.push(f), onTitle: (t) => titles.push(t), onExit: exited,
	});
	await new Promise((r) => setTimeout(r, 600));
	assert.equal(frames.length, 1);
	assert.deepEqual([frames[0].w, frames[0].h, [...frames[0].rgba]], [2, 1, [1, 2, 3, 255, 4, 5, 6, 255]]);
	assert.ok(titles.includes("init 40x10"));
	e.key("a", "a");
	e.resize();
	await new Promise((r) => setTimeout(r, 300));
	assert.ok(titles.includes("key a") && titles.includes("size 40"));
	e.close();
	assert.equal(await done, 0);
	rmSync(shm, { recursive: true });
});

test("openEmbed: a missing binary reports exit -1", async () => {
	const code = await new Promise((r) => openEmbed({ command: ["/nonexistent-tb"], geometry, onExit: r }));
	assert.equal(code, -1);
});
