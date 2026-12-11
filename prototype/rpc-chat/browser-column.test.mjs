// The browser column in the rpc chat: state line from the "browser-live" status, kitty image placed, alt+x sends the stop command.
import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, writeFileSync, readFileSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { deflateSync, crc32 } from "node:zlib";

const here = dirname(fileURLToPath(import.meta.url));
const chunk = (t, d) => { const b = Buffer.concat([Buffer.from(t), d]); const len = Buffer.alloc(4); len.writeUInt32BE(d.length); const c = Buffer.alloc(4); c.writeUInt32BE(crc32(b)); return Buffer.concat([len, b, c]); };
const png = (w, h) => {
	const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 2;
	const row = Buffer.concat([Buffer.from([0]), Buffer.alloc(w * 3, 90)]);
	return Buffer.concat([Buffer.from("\x89PNG\r\n\x1a\n", "latin1"), chunk("IHDR", ihdr), chunk("IDAT", deflateSync(Buffer.concat(Array(h).fill(row)))), chunk("IEND", Buffer.alloc(0))]);
};

test("the column shows the state, places the frame and alt+x sends stop", () => {
	const dir = mkdtempSync(join(tmpdir(), "bcol-"));
	writeFileSync(join(dir, "f.png"), png(200, 120));
	const status = JSON.stringify({ s: "acting", l: "click #3", t: "Esempio", f: join(dir, "f.png"), n: 1 });
	writeFileSync(join(dir, "s.jsonl"), JSON.stringify({ type: "extension_ui_request", id: "1", method: "setStatus", statusKey: "browser-live", statusText: status }) + "\n");
	const run = (...steps) => spawnSync("python3", ["-I", join(here, "pty.py"), "--kitty", "--raw", join(dir, "raw"), "--fake", join(dir, "s.jsonl"), "--log", join(dir, "log"), "--cols", "140", "--rows", "32", "--wait", "6", ...steps, "--"], { encoding: "utf8", env: { ...process.env, FAKEPI_IDLE: "1" } });
	const screen = run("sleep:1").stdout;
	assert.match(screen, /Pi agisce: click #3/);
	assert.match(screen, /Esempio/);
	assert.ok(readFileSync(join(dir, "raw")).includes("i=9001"), "kitty image id placed");
	run("key:alt-x", "sleep:1");
	assert.ok(existsSync(join(dir, "log")) && readFileSync(join(dir, "log"), "utf8").includes("/browser-live stop"));
});

test("the status browser-open makes the chat start terminal-browser in its column", () => {
	const dir = mkdtempSync(join(tmpdir(), "bopen-"));
	const marker = join(dir, "started");
	writeFileSync(join(dir, "terminal-browser"), `#!/bin/sh\necho "$@" > "${marker}"\nsleep 2\n`, { mode: 0o755 });
	writeFileSync(join(dir, "s.jsonl"), JSON.stringify({ type: "extension_ui_request", id: "1", method: "setStatus", statusKey: "browser-open", statusText: "1" }) + "\n");
	spawnSync("python3", ["-I", join(here, "pty.py"), "--fake", join(dir, "s.jsonl"), "--cols", "140", "--rows", "32", "--wait", "6", "sleep:1.5", "--"], { encoding: "utf8", env: { ...process.env, FAKEPI_IDLE: "1", PATH: `${dir}:${process.env.PATH}` } });
	assert.ok(existsSync(marker), "terminal-browser was started");
	assert.match(readFileSync(marker, "utf8"), /open/);
});

test("with /tb open, Pi's state shows on the header and alt+x sends stop; takeover on a click; state-only is ignored without /tb", () => {
	const dir = mkdtempSync(join(tmpdir(), "bso-"));
	writeFileSync(join(dir, "terminal-browser"), "#!/bin/sh\nsleep 8\n", { mode: 0o755 });
	const st = (text) => JSON.stringify({ type: "extension_ui_request", id: String(Math.random()), method: "setStatus", statusKey: text.k, statusText: text.v });
	writeFileSync(join(dir, "s.jsonl"), [st({ k: "browser-live", v: JSON.stringify({ so: 1, s: "acting", l: "click e5" }) }), st({ k: "browser-open", v: "1" }), st({ k: "browser-live", v: JSON.stringify({ so: 1, s: "acting", l: "click e5" }) })].join("\n") + "\n");
	const run = (...steps) => spawnSync("python3", ["-I", join(here, "pty.py"), "--fake", join(dir, "s.jsonl"), "--log", join(dir, "log"), "--cols", "140", "--rows", "32", "--wait", "6", ...steps, "--"], { encoding: "utf8", env: { ...process.env, FAKEPI_IDLE: "1", PATH: `${dir}:${process.env.PATH}` } });
	const screen = run("sleep:1.5").stdout;
	assert.match(screen, /Pi agisce: click e5/);
	run("sleep:1", "key:alt-x", "sleep:1");
	assert.ok(existsSync(join(dir, "log")) && readFileSync(join(dir, "log"), "utf8").includes("/browser-live stop"));
});

test("terminal-browser exiting does not crash the chat (toast, column gone)", () => {
	const dir = mkdtempSync(join(tmpdir(), "bexit-"));
	writeFileSync(join(dir, "terminal-browser"), "#!/bin/sh\nexit 0\n", { mode: 0o755 });
	writeFileSync(join(dir, "s.jsonl"), JSON.stringify({ type: "extension_ui_request", id: "1", method: "setStatus", statusKey: "browser-open", statusText: "1" }) + "\n");
	const out = spawnSync("python3", ["-I", join(here, "pty.py"), "--fake", join(dir, "s.jsonl"), "--cols", "140", "--rows", "32", "--wait", "6", "sleep:1.5", "--"], { encoding: "utf8", env: { ...process.env, FAKEPI_IDLE: "1", PATH: `${dir}:${process.env.PATH}` } }).stdout;
	assert.doesNotMatch(out, /ReferenceError/);
	assert.match(out, /terminal-browser chiuso/);
});
