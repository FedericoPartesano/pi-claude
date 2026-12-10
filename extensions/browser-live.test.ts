import { test } from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import browser from "./browser.ts";
import { findChrome } from "./browser/chrome.ts";
import { abortable, BrowserLive, LiveRefusal, publishLive, sharedLive, type LiveSnapshot } from "./browser/live.ts";
import { BrowserSession } from "./browser/session.ts";

const chrome = findChrome();
const skip = !chrome && "Chrome non installato";

test("states: idle → acting → idle; subscribers see every change; stop, take-over and resume", () => {
	const live = new BrowserLive();
	const seen: LiveSnapshot[] = [];
	const off = live.subscribe((snapshot) => seen.push(snapshot));
	assert.equal(live.state, "idle");
	const step = live.begin("click e3");
	assert.deepEqual(seen.at(-1), { state: "acting", label: "click e3" });
	step.end();
	step.end();
	assert.equal(live.state, "idle", "end is idempotent");
	live.takeOver();
	assert.equal(live.state, "waiting");
	live.resume();
	assert.equal(live.state, "idle");
	live.stop();
	assert.equal(live.state, "stopped");
	live.resume();
	assert.equal(live.state, "idle");
	assert.deepEqual(seen.map((snapshot) => snapshot.state), ["acting", "idle", "waiting", "idle", "stopped", "idle"]);
	off();
	live.stop();
	assert.equal(seen.length, 6, "unsubscribed listeners hear nothing");
});

test("take-over and stop refuse new steps until resume; resume of an idle state does nothing", () => {
	const live = new BrowserLive();
	live.takeOver();
	assert.throws(() => live.begin("open"), (error: LiveRefusal) => error instanceof LiveRefusal && error.reason === "waiting");
	live.resume();
	live.begin("open").end();
	live.stop();
	assert.throws(() => live.begin("open"), (error: LiveRefusal) => error.reason === "stopped");
	live.resume();
	const seen: string[] = [];
	live.subscribe((snapshot) => seen.push(snapshot.state));
	live.resume();
	assert.deepEqual(seen, [], "no change, no notification");
});

test("stop and take-over abort the running step; its end() does not undo them", () => {
	const live = new BrowserLive();
	const first = live.begin("act");
	live.stop();
	assert.ok(first.signal.aborted);
	first.end();
	assert.equal(live.state, "stopped");
	live.resume();
	const second = live.begin("act");
	live.takeOver();
	assert.ok(second.signal.aborted);
	second.end();
	assert.equal(live.state, "waiting");
});

test("the outer _signal aborts the step, and an already aborted one never starts", async () => {
	const live = new BrowserLive();
	const outer = new AbortController();
	const step = live.begin("eval", outer.signal);
	const pending = abortable(new Promise<never>(() => {}), step.signal);
	outer.abort();
	await assert.rejects(pending);
	step.end();
	assert.equal(live.state, "idle", "an outer abort is not a stop: Pi may act again");
	assert.throws(() => live.begin("eval", outer.signal), /annullata/);
	assert.equal(live.state, "idle");
});

test("the shared object is on a global symbol for the hosts", () => {
	const live = new BrowserLive();
	publishLive(live);
	assert.equal(sharedLive(), live);
	assert.equal((globalThis as Record<symbol, unknown>)[Symbol.for("pi-claude/browser-live")], live);
	publishLive(undefined);
	assert.equal(sharedLive(), undefined);
});

function tool() {
	const tools: Record<string, any> = {};
	const commands: Record<string, any> = {};
	const events: Record<string, () => void> = {};
	const pi = { on: (name: string, fn: () => void) => (events[name] = fn), registerTool: (t: any) => (tools[t.name] = t), registerCommand: (name: string, c: any) => (commands[name] = c), getActiveTools: () => [], setActiveTools: () => {} } as any;
	browser(pi);
	const ctx = { cwd: tmpdir(), hasUI: false, ui: {} } as any;
	const run = async (params: object, signal?: AbortSignal): Promise<string> => (await tools.browser.execute("1", params, signal, undefined, ctx)).content[0].text;
	return { run, commands, shutdown: () => events.session_shutdown?.() };
}

test("the tool refuses to act while the user has the page or after a stop, and says so (no Chrome started)", async () => {
	const t = tool();
	const live = sharedLive() as BrowserLive;
	live.takeOver();
	assert.match(await t.run({ action: "open", url: "file:///tmp/x.html" }), /preso il controllo/);
	live.resume();
	live.stop();
	assert.match(await t.run({ action: "snapshot" }), /fermato il browser/);
	assert.match(await t.run({ action: "logs" }), /nessun errore/, "reading logs needs no page");
	live.resume();
	const outer = new AbortController();
	outer.abort();
	assert.match(await t.run({ action: "snapshot" }, outer.signal), /annullata/);
	t.shutdown();
	assert.equal(sharedLive(), undefined);
});

function pages() {
	// Never attach to a terminal-browser the user has open: these tests need their own Chrome.
	process.env.PI_BROWSER_BACKEND = "chrome";
	process.env.PI_BROWSER_HEADLESS = "1";
	const dir = mkdtempSync(join(tmpdir(), "pi-browser-live-"));
	process.env.PI_BROWSER_PROFILE = join(dir, "profile");
	writeFileSync(join(dir, "slow.html"), "<title>Lento</title><h1>Aspetto</h1><button onclick=\"new Promise(() => {}); window.hang = true\">Niente</button>");
	return dir;
}

test("a real Chrome: _signal, stop and take-over cut a running step short, and Pi can go on after resume", { skip, timeout: 60_000 }, async () => {
	const dir = pages();
	const t = tool();
	const live = sharedLive() as BrowserLive;
	try {
		assert.match(await t.run({ action: "open", url: `file://${join(dir, "slow.html")}` }), /heading "Aspetto"/);
		assert.equal(live.state, "idle");
		const hang = { action: "eval", js: "new Promise((resolve) => setTimeout(resolve, 20000))" };
		// Pi's own _signal.
		let outer = new AbortController();
		let started = Date.now();
		let pending = t.run(hang, outer.signal);
		setTimeout(() => outer.abort(), 200);
		assert.match(await pending, /annullata/);
		assert.ok(Date.now() - started < 5000, "the eval did not run its 20 s");
		assert.equal(live.state, "idle");
		// The user's stop.
		started = Date.now();
		pending = t.run(hang);
		setTimeout(() => live.stop(), 200);
		assert.match(await pending, /Fermato dall'utente/);
		assert.ok(Date.now() - started < 5000);
		assert.equal(live.state, "stopped");
		assert.match(await t.run({ action: "snapshot" }), /fermato il browser/);
		// Take-over, then resume: Pi works again on the same page.
		live.resume();
		pending = t.run(hang);
		setTimeout(() => live.takeOver(), 200);
		assert.match(await pending, /preso il controllo/);
		assert.match(await t.run({ action: "snapshot" }), /preso il controllo/);
		live.resume();
		assert.match(await t.run({ action: "snapshot" }), /heading "Aspetto"/);
		assert.equal(live.state, "idle");
	} finally {
		await t.run({ action: "close" });
		t.shutdown();
	}
});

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

test("waits after an action are on a condition: a page that keeps changing is waited for, a still one is not", { skip, timeout: 60_000 }, async () => {
	const dir = pages();
	writeFileSync(
		join(dir, "chain.html"),
		`<title>Catena</title><ul id="l"></ul><button onclick="let i=0;const t=()=>{const li=document.createElement('li');li.textContent='voce '+i;l.append(li);if(++i<6)setTimeout(t,80)};t()">Carica</button><button>Niente</button>`,
	);
	const session = new BrowserSession();
	try {
		const opened = await session.open(`file://${join(dir, "chain.html")}`);
		const load = /\[(e\d+)\] button "Carica"/.exec(opened)![1];
		const nothing = /\[(e\d+)\] button "Niente"/.exec(opened)![1];
		// 6 items, 80 ms apart (400 ms): the old fixed 300 ms pause saw only the first four.
		const diff = await session.act(load, "click");
		assert.match(diff, /voce 5/, "the last item of the chain is in the answer");
		const started = Date.now();
		await session.act(nothing, "click");
		assert.ok(Date.now() - started < 600, `a still page returns soon (${Date.now() - started} ms)`);
	} finally {
		session.close();
	}
});

test("a click that navigates to a slow page waits for it, however late the server answers", { skip, timeout: 60_000 }, async () => {
	const dir = pages();
	const server = createServer((request, response) => {
		if (request.url === "/next") return void setTimeout(() => response.writeHead(200, { "content-type": "text/html" }).end("<title>Dopo</title><h1>Pagina lenta</h1>"), 900);
		response.writeHead(200, { "content-type": "text/html" }).end("<title>Prima</title><h1>Inizio</h1><a href='/next'>Vai</a>");
	});
	await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
	const base = `http://127.0.0.1:${(server.address() as { port: number }).port}`;
	void dir;
	const session = new BrowserSession();
	try {
		const opened = await session.open(`${base}/`);
		const link = /\[(e\d+)\] link "Vai"/.exec(opened)![1];
		const result = await session.act(link, "click");
		assert.match(result, /nuova pagina/);
		assert.match(result, /Pagina lenta/);
	} finally {
		session.close();
		server.close();
	}
});
