// The live view needs pi-tui, which exists only inside Pi: it runs in the pi-ui job, not in the extensions one.
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { findChrome } from "../../extensions/browser/chrome.ts";
import { BrowserLive, sharedLive } from "../../extensions/browser/live.ts";

// browser.ts needs Pi's types, which pi-ui's tsc does not resolve: loaded by a computed path, so only node resolves it.
const browser: (pi: any) => void = (await import(new URL("../../extensions/browser.ts", import.meta.url).href)).default;

const skip = !findChrome() && "Chrome non installato";

function tool() {
	const tools: Record<string, any> = {};
	const commands: Record<string, any> = {};
	const events: Record<string, () => void> = {};
	const pi = { on: (name: string, fn: () => void) => (events[name] = fn), registerTool: (t: any) => (tools[t.name] = t), registerCommand: (name: string, c: any) => (commands[name] = c), getActiveTools: () => [], setActiveTools: () => {} } as any;
	browser(pi);
	return { run: async (params: object) => (await tools.browser.execute("1", params, undefined, undefined, { cwd: tmpdir(), hasUI: false, ui: {} })).content[0].text as string, commands, shutdown: () => events.session_shutdown?.() };
}

function pages() {
	// Never attach to a terminal-browser the user has open: this test needs its own Chrome.
	process.env.PI_BROWSER_BACKEND = "chrome";
	process.env.PI_BROWSER_HEADLESS = "1";
	const dir = mkdtempSync(join(tmpdir(), "pi-browser-live-"));
	process.env.PI_BROWSER_PROFILE = join(dir, "profile");
	writeFileSync(join(dir, "slow.html"), "<title>Lento</title><h1>Aspetto</h1>");
	return dir;
}

test("the live view: the column gets the state, its stop button and the user's touch reach BrowserLive", { skip, timeout: 60_000 }, async () => {
	const dir = pages();
	process.env.PI_IMAGE_PROTOCOL = "kitty";
	const states: string[] = [];
	let frames = 0;
	let input: ((event: { type: string; fx?: number; fy?: number; data?: string }) => void) | undefined;
	(globalThis as Record<symbol, unknown>)[Symbol.for("pi-claude/browser-column")] = {
		available: () => true,
		open: () => {},
		close: () => {},
		setFrame: () => frames++,
		setTitle: () => {},
		setState: (state: string | undefined) => states.push(String(state)),
		onInput: (handler: typeof input) => (input = handler),
	};
	const t = tool();
	const live = sharedLive() as BrowserLive;
	const notes: string[] = [];
	const ctx = { cwd: tmpdir(), hasUI: true, mode: "tui", ui: { notify: (message: string) => notes.push(message) } } as any;
	try {
		await t.commands.browser.handler("view", ctx);
		assert.ok(input, `the column is wired: ${notes.join(" ")}`);
		assert.equal(states.at(-1), "idle");
		// Wait for Chrome to be up (the first frame), so closing at the end leaves nothing behind.
		for (let waited = 0; !frames && waited < 20_000; waited += 100) await new Promise((resolve) => setTimeout(resolve, 100));
		assert.ok(frames > 0, "the page is connected");
		input!({ type: "stop" });
		assert.equal(live.state, "stopped");
		assert.equal(states.at(-1), "stopped");
		input!({ type: "resume" });
		assert.equal(live.state, "idle");
		input!({ type: "click", fx: 0.5, fy: 0.5 });
		assert.equal(live.state, "waiting", "touching the page takes it over");
		assert.equal(states.at(-1), "waiting");
		input!({ type: "release" });
		assert.equal(live.state, "idle", "Esc hands the page back");
		await t.commands.browser.handler("view", ctx);
		assert.equal(states.at(-1), "undefined", "closing the view clears the state");
	} finally {
		await t.run({ action: "close" });
		t.shutdown();
		delete (globalThis as Record<symbol, unknown>)[Symbol.for("pi-claude/browser-column")];
	}
});

