import assert from "node:assert/strict";
import { chmodSync, existsSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { startChrome } from "./browser/chrome.ts";
import { createRpcColumn, LIVE_STATUS_KEY, OPEN_STATUS_KEY, parseLiveCommand, requestTerminalBrowser } from "./browser/rpc-column.ts";

const png = Buffer.from("PNGDATA").toString("base64");
const rig = (minGapMs = 90) => {
	const statuses: Array<[string, string | undefined]> = [];
	let t = 1000;
	const dir = join(mkdtempSync(join(tmpdir(), "rc-")), "live");
	const column = createRpcColumn({ ui: { setStatus: (k, v) => statuses.push([k, v]) }, dir, minGapMs, now: () => t });
	return { column, statuses, dir, tick: (ms: number) => (t += ms) };
};

test("parseLiveCommand: verbs and clamping", () => {
	assert.deepEqual(parseLiveCommand("click 0.5 0.25"), { type: "click", fx: 0.5, fy: 0.25 });
	assert.deepEqual(parseLiveCommand("click 2 -1"), { type: "click", fx: 1, fy: 0 });
	assert.deepEqual(parseLiveCommand("wheel 0.1 0.2 120"), { type: "wheel", fx: 0.1, fy: 0.2, deltaY: 120 });
	assert.deepEqual(parseLiveCommand(`key ${Buffer.from("ab").toString("base64")}`), { type: "key", data: "ab" });
	for (const verb of ["stop", "resume", "release"]) assert.deepEqual(parseLiveCommand(verb), { type: verb });
	for (const bad of ["", "click", "click x y", "wheel 0.1 0.2", "key", "nope 1 2"]) assert.equal(parseLiveCommand(bad), undefined, bad);
});

test("nothing is sent or written before open", () => {
	const { column, statuses, dir } = rig();
	column.setState("acting", "click");
	column.setFrame(png);
	assert.equal(statuses.length, 0);
	assert.equal(existsSync(dir), false);
});

test("open publishes state; the frame goes to a file and the status carries its path", () => {
	const { column, statuses, dir } = rig();
	column.open();
	column.setState("acting", "click #3");
	column.setTitle("Esempio");
	column.setFrame(png);
	const last = JSON.parse(statuses.at(-1)![1]!);
	assert.equal(statuses.at(-1)![0], LIVE_STATUS_KEY);
	assert.equal(last.s, "acting");
	assert.equal(last.l, "click #3");
	assert.equal(last.t, "Esempio");
	assert.equal(last.f, join(dir, "frame.png"));
	assert.equal(readFileSync(last.f, "utf8"), "PNGDATA");
	assert.ok(!statuses.some(([, v]) => v?.includes(png)), "the PNG must not travel in the status");
});

test("frames closer than the gap are coalesced; the latest one lands after the gap", async () => {
	const { column, statuses, tick } = rig(30);
	column.open();
	column.setFrame(Buffer.from("one").toString("base64"));
	const after = statuses.length;
	tick(5);
	column.setFrame(Buffer.from("two").toString("base64"));
	column.setFrame(Buffer.from("three").toString("base64"));
	assert.equal(statuses.length, after, "throttled");
	tick(40);
	await new Promise((resolve) => setTimeout(resolve, 60));
	const last = JSON.parse(statuses.at(-1)![1]!);
	assert.equal(readFileSync(last.f, "utf8"), "three");
});

test("same state is not published twice; close clears the status and the folder", () => {
	const { column, statuses, dir } = rig();
	column.open();
	column.setState("idle");
	const n = statuses.length;
	column.setState("idle");
	assert.equal(statuses.length, n);
	column.setFrame(png);
	column.close();
	assert.deepEqual(statuses.at(-1), [LIVE_STATUS_KEY, undefined]);
	assert.equal(existsSync(dir), false);
});

test("input reaches the handler only while one is set", () => {
	const { column } = rig();
	const seen: string[] = [];
	column.input({ type: "stop" });
	column.onInput((input) => seen.push(input.type));
	column.input({ type: "stop" });
	column.input({ type: "resume" });
	column.onInput(undefined);
	column.input({ type: "stop" });
	assert.deepEqual(seen, ["stop", "resume"]);
});

test("requestTerminalBrowser: one status with a value, then cleared", () => {
	const seen: Array<[string, string | undefined]> = [];
	requestTerminalBrowser({ setStatus: (k, v) => seen.push([k, v]) });
	assert.equal(seen.length, 2);
	assert.equal(seen[0][0], OPEN_STATUS_KEY);
	assert.ok(seen[0][1]);
	assert.deepEqual(seen[1], [OPEN_STATUS_KEY, undefined]);
});

test("startChrome: with none open, asks the host to open terminal-browser and attaches to it", async () => {
	const dir = mkdtempSync(join(tmpdir(), "tbfake-"));
	const flag = join(dir, "opened");
	const bin = join(dir, "terminal-browser");
	const json = JSON.stringify({ self: null, browsers: [{ key: "9-1", cdpPort: 4321, inCurrentTab: false, tabs: [{ id: 1, active: true, targetId: "T1" }] }] });
	writeFileSync(bin, `#!/bin/sh\nif [ -f "${flag}" ]; then echo '${json}'; else echo '{"self":null,"browsers":[]}'; fi\n`);
	chmodSync(bin, 0o755);
	const path = process.env.PATH;
	process.env.PATH = `${dir}:${path}`;
	delete process.env.PI_BROWSER_BACKEND;
	delete process.env.PI_BROWSER_CDP;
	try {
		let asked = 0;
		const chrome = await startChrome({ openTerminal: () => { asked++; writeFileSync(flag, "1"); } });
		assert.equal(asked, 1);
		assert.deepEqual({ endpoint: chrome.endpoint, attached: chrome.attached, targetId: chrome.targetId }, { endpoint: "http://127.0.0.1:4321", attached: true, targetId: "T1" });
		// one already open: the host is not asked
		await startChrome({ openTerminal: () => { asked++; } });
		assert.equal(asked, 1);
	} finally {
		process.env.PATH = path;
	}
});

test("parseLiveCommand: takeover verb", () => {
	assert.deepEqual(parseLiveCommand("takeover"), { type: "takeover" });
});
