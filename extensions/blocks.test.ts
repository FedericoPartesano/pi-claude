import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync } from "node:fs";
import { request } from "node:http";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import blocks, { foldCosts, blockLinks, blockRecalls, blockStats, contextReport, blockMessages, blockTree, startServer } from "./blocks.ts";

const user = (id: string, text: string) => ({ type: "message", id, message: { role: "user", content: [{ type: "text", text }] } });
const call = (id: string, callId: string, path: string) => ({ type: "message", id, message: { role: "assistant", content: [{ type: "text", text: "Leggo." }, { type: "toolCall", id: callId, name: "read", arguments: { path } }] } });
const result = (id: string, callId: string, text: string) => ({ type: "message", id, message: { role: "toolResult", toolCallId: callId, toolName: "read", content: [{ type: "text", text }] } });
const entries = [
	{ type: "session", id: "s0" },
	user("u1", "Leggi log/0001.md"),
	call("a1", "t1", "log/0001.md"),
	result("r1", "t1", "porta 9124"),
	user("u2", "Leggi log/0002.md"),
	call("a2", "t2", "log/0002.md"),
	result("r2", "t2", "scadenza 7 gennaio"),
	user("u3", "Domanda finale"),
];
const block = (blockId: string, ids: string[], extra: Record<string, unknown> = {}) => ({ blockId, topic: `Topic ${blockId}`, summary: `Summary ${blockId}`, tier: "1", active: true, compressedTokens: 1200, directBlockIds: [], directMessageIds: ids, effectiveMessageIds: ids, ...extra });
const state = {
	blocks: [
		block("b1", ["u1", "a1", "a1#t1", "r1"], { active: false }),
		block("b2", ["u2", "a2", "r2"], { active: false }),
		block("b3", ["u1", "a1", "a1#t1", "r1", "u2", "a2", "r2"], { directBlockIds: ["b1", "b2"], directMessageIds: [] }),
	],
};

test("blockTree: top-level blocks with their children, and the messages still live", () => {
	const tree = blockTree(state, entries);
	assert.deepEqual(tree.blocks.map((b) => b.blockId), ["b3"]);
	assert.deepEqual(tree.blocks[0].children.map((b) => b.blockId), ["b1", "b2"]);
	assert.equal(tree.blocks[0].messages, 6);
	assert.equal(tree.blocks[0].summary, "Summary b3");
	assert.equal(tree.live, 1);
	assert.equal(tree.active, 1);
	assert.equal(tree.compressedTokens, 1200);
});

test("blockMessages: the original messages of a block, in session order, tool call refs merged into their entry", () => {
	const messages = blockMessages(state, entries, "b1");
	assert.deepEqual(messages.map((m) => m.id), ["u1", "a1", "r1"]);
	assert.equal(messages[0].role, "user");
	assert.deepEqual(messages[1].parts, [{ kind: "text", text: "Leggo." }, { kind: "tool", text: 'read {"path":"log/0001.md"}' }]);
	assert.deepEqual(messages[2].parts, [{ kind: "result", text: "porta 9124" }]);
	assert.equal(messages[2].label, "read");
	assert.equal(blockMessages(state, entries, "b9"), undefined);
});

test("server: page, state and block behind a token, nothing without it, live updates on change", async (t) => {
	const dir = mkdtempSync(join(tmpdir(), "blocks-"));
	const file = join(dir, "s.jsonl");
	writeFileSync(file, entries.map((e) => JSON.stringify(e)).join("\n"));
	writeFileSync(`${file}.acp.json`, JSON.stringify(state));
	const server = await startServer(() => file);
	t.after(() => server.close());
	const base = server.url.replace(/\/\?.*$/, "");
	const token = new URL(server.url).searchParams.get("t");
	assert.match(server.url, /^http:\/\/127\.0\.0\.1:\d+\/\?t=[0-9a-f]{32}$/);
	assert.equal((await fetch(`${base}/api/state`)).status, 403);
	const rebound = await new Promise<number>((resolve, reject) => {
		const u = new URL(`${base}/api/state?t=${token}`);
		request({ host: "127.0.0.1", port: u.port, path: u.pathname + u.search, headers: { host: "evil.example" } }, (res) => {
			res.resume();
			resolve(res.statusCode ?? 0);
		}).on("error", reject).end();
	});
	assert.equal(rebound, 403);
	const page = await (await fetch(server.url)).text();
	assert.match(page, /<title>Blocchi della memoria<\/title>/);
	// The vendored graph library is served only behind the token, and the page may load it.
	assert.match(page, /<script src="\/force-graph\.js\?t=/);
	assert.match((await fetch(server.url)).headers.get("content-security-policy") ?? "", /script-src 'self' 'unsafe-inline'/);
	assert.equal((await fetch(`${base}/force-graph.js`)).status, 403);
	const lib = await fetch(`${base}/force-graph.js?t=${token}`);
	assert.equal(lib.status, 200);
	assert.match(lib.headers.get("content-type") ?? "", /javascript/);
	assert.match(await lib.text(), /ForceGraph/);
	const got = await (await fetch(`${base}/api/state?t=${token}`)).json();
	assert.equal(got.blocks[0].blockId, "b3");
	assert.equal(got.file, file);
	const opened = await (await fetch(`${base}/api/block/b2?t=${token}`)).json();
	assert.deepEqual(opened.messages.map((m: { id: string }) => m.id), ["u2", "a2", "r2"]);
	assert.equal((await fetch(`${base}/api/block/b9?t=${token}`)).status, 404);
	// A change to the sidecar reaches an open event stream.
	const controller = new AbortController();
	const events = await fetch(`${base}/events?t=${token}`, { signal: controller.signal });
	const reader = (events.body as ReadableStream<Uint8Array>).getReader();
	await reader.read();
	setTimeout(() => writeFileSync(`${file}.acp.json`, JSON.stringify({ blocks: [] })), 50);
	const deadline = Date.now() + 3000;
	let text = "";
	while (!text.includes("change") && Date.now() < deadline) text += new TextDecoder().decode((await reader.read()).value);
	controller.abort();
	assert.match(text, /change/);
});

test("/blocks starts one server for the session and closes it on shutdown", async () => {
	const handlers: Record<string, (event: unknown, ctx: unknown) => unknown> = {};
	const commands: Record<string, { handler: (args: string, ctx: unknown) => Promise<void> }> = {};
	process.env.PI_BLOCCHI_NO_OPEN = "1";
	blocks({ on: (name: string, handler: never) => void (handlers[name] = handler), registerCommand: (name: string, spec: never) => void (commands[name] = spec) } as never);
	const notes: string[] = [];
	const ctx = { sessionManager: { getSessionFile: () => undefined }, ui: { notify: (text: string) => notes.push(text) } };
	await commands.blocks.handler("", ctx);
	assert.match(notes[0], /Sessione non salvata/);
	const dir = mkdtempSync(join(tmpdir(), "blocks-"));
	const file = join(dir, "s.jsonl");
	writeFileSync(file, "");
	const ctx2 = { sessionManager: { getSessionFile: () => file }, ui: { notify: (text: string) => notes.push(text) } };
	await commands.blocks.handler("", ctx2);
	await commands.blocks.handler("", ctx2);
	const urls = notes.slice(1).map((n) => n.match(/http:\S+/)?.[0]);
	assert.equal(urls.length, 2);
	assert.equal(urls[0], urls[1]);
	assert.equal((await fetch(urls[0] as string)).status, 200);
	await handlers.session_shutdown({}, ctx2);
	await assert.rejects(fetch(urls[0] as string));
});

test("panel status: billion-context on with its blocks, or plainly off with the fix", async () => {
	const handlers: Record<string, (event: unknown, ctx: unknown) => Promise<void> | void> = {};
	let tools = [{ name: "read" }, { name: "compress" }];
	blocks({ on: (name: string, handler: never) => void (handlers[name] = handler), registerCommand: () => {}, getAllTools: () => tools } as never);
	const dir = mkdtempSync(join(tmpdir(), "blocks-"));
	const file = join(dir, "s.jsonl");
	writeFileSync(file, "");
	const status = new Map<string, string | undefined>();
	// The system prompt counts too (chars/4, like the package): 8000 chars = 2k.
	const ctx = { getSystemPrompt: () => "x".repeat(8_000), sessionManager: { getSessionFile: () => file }, ui: { setStatus: (k: string, v?: string) => status.set(k, v), notify: () => {} } };
	await handlers.session_start({}, ctx);
	assert.equal(status.get("billion-context"), "attivo · 2k/100k · nessun blocco");
	// Live context as billion-context counts it: messages not covered by an active block, plus the summaries.
	const acp = {
		blocks: [block("b1", ["u1"], { compressedTokens: 42_000, summary: "x".repeat(4_000) }), block("b2", ["u2"], { active: false })],
		messageRefs: { byRaw: { u1: "m00001", u2: "m00002", u3: "m00003" } },
		tokenSnapshot: { m00001: 42_000, m00002: 20_000, m00003: 6_000 },
	};
	writeFileSync(`${file}.acp.json`, JSON.stringify(acp));
	await handlers.agent_end({}, ctx);
	assert.equal(status.get("billion-context"), "attivo · 29k/100k · 1 blocco · 42k compressi");
	tools = [{ name: "read" }];
	await handlers.session_start({}, ctx);
	assert.equal(status.get("billion-context"), "spento · rilancia install.sh");
});

test("blockLinks: absorbed blocks, summaries citing messages of another block, rare terms shared (top 2 per block)", () => {
	const B = (blockId: string, ids: string[], summary: string, extra: Record<string, unknown> = {}) => ({ blockId, topic: blockId, summary, active: true, directMessageIds: ids, effectiveMessageIds: ids, directBlockIds: [], ...extra });
	const links = blockLinks({
		messageRefs: { byRaw: { u1: "m00001", a1: "m00002", u2: "m00003", u3: "m00004", u4: "m00005", u5: "m00006" } },
		blocks: [
			B("b1", ["u1", "a1", "a1#t1"], "Porta del server letta da config/server.yaml.", { active: false }),
			B("b2", ["u2"], "Scadenza del contratto Fincons spostata."),
			// Absorbs b1 and cites m00003 (in b2) and m00002 (in b1: already linked as absorbed, not repeated).
			B("b3", ["u3"], "Riprende m00003 e m00002: config/server.yaml cambiata.", { directBlockIds: ["b1"], effectiveMessageIds: ["u3", "u1", "a1"] }),
			B("b4", ["u4"], "Contratto Fincons rinnovato, nuova scadenza."),
			B("b5", ["u5"], "Nulla in comune con gli altri."),
			// Only two plain words in common: too weak for a theme line.
			B("b6", [], "Libreria installata e aggiornata."),
			B("b7", [], "Pacchetto installata, aggiornata ieri."),
		],
	});
	const has = (from: string, to: string, kind: string) => links.some((l) => l.from === from && l.to === to && l.kind === kind);
	assert.ok(has("b3", "b1", "absorbs"));
	assert.ok(has("b3", "b2", "cites"));
	assert.deepEqual(links.find((l) => l.kind === "cites")?.why, ["m00003"]);
	assert.ok(!has("b3", "b1", "cites"), "absorbed already linked");
	const theme = links.filter((l) => l.kind === "theme");
	assert.deepEqual(theme.map((l) => [l.from, l.to].sort().join("-")), ["b2-b4"]);
	assert.ok(theme[0].why.includes("fincons"));
	assert.ok(!links.some((l) => l.from === "b5" || l.to === "b5"));
	// b1/b3 share config/server.yaml, but they are already linked (absorbs): no extra theme line.
	assert.ok(!theme.some((l) => [l.from, l.to].includes("b1")));
});

test("blockRecalls: when, which block, why, nudge, and a verdict on whether the recall helped", () => {
	const call = (id: string, at: string, reason: string, name: string, args: unknown, callId: string) => ({ type: "message", id, timestamp: at, message: { role: "assistant", content: [{ type: "thinking", thinking: reason }, { type: "toolCall", id: callId, name, arguments: args }] } });
	const res = (id: string, callId: string, text: string) => ({ type: "message", id, message: { role: "toolResult", toolCallId: callId, toolName: "x", content: [{ type: "text", text }] } });
	const say = (id: string, text: string) => ({ type: "message", id, message: { role: "assistant", content: [{ type: "text", text }] } });
	const st = { blocks: [{ blockId: "b1", summary: "Config del servizio", active: true, compressedTokens: 5000, createdAt: Date.parse("2026-12-01T09:59:00Z") }, { blockId: "b2", summary: "altro", active: true, compressedTokens: 900 }] };
	const log = [
		user("u1", "Qual è la porta?"),
		call("a1", "2026-12-01T10:00:00Z", "Mi serve la porta esatta", "decompress", { blockId: "b1" }, "c1"),
		res("r1", "c1", "Block b1 (3 items, 900 chars) written to /home/x/.cache/pi/acp-decompress/b1-111.txt.\nPreview"),
		call("a2", "2026-12-01T10:00:05Z", "Leggo il dump", "bash", { command: "grep porta /home/x/.cache/pi/acp-decompress/b1-*.txt" }, "c2"),
		res("r2", "c2", "porta 9124 servizio nginx-edge regione eu-west-1"),
		say("a3", "La porta è 9124 (nginx-edge, eu-west-1)."),
		user("u2", "E il resto?"),
		call("a4", "2026-12-01T10:05:00Z", "Controllo b2", "decompress", { blockId: "b2" }, "c3"),
		res("r3", "c3", "Block b2 (2 items, 400 chars) written to /home/x/.cache/pi/acp-decompress/b2-222.txt.\nPreview"),
		say("a5", "Basta il riassunto."),
	];
	const [a, b] = blockRecalls(st, log);
	assert.equal(a.blockId, "b1");
	assert.equal(a.at, "2026-12-01T10:00:00Z");
	assert.equal(a.why, "Mi serve la porta esatta");
	assert.equal(a.chars, 900);
	assert.equal(a.verdict, "utile");
	assert.equal(a.sinceFold, 60_000);
	assert.ok((a.tokens ?? 0) > 0 && (b.tokens ?? 0) > 0);
	assert.equal(b.sinceFold, undefined);
	const stats = blockStats(st, [a, b]);
	assert.equal(stats[0].status, "ripagato");
	assert.equal(stats[0].net, stats[0].saved - (a.tokens ?? 0));
	assert.equal(stats[1].status, "richiamato per niente");
	assert.equal(b.blockId, "b2");
	assert.equal(b.verdict, "non letto");
	assert.equal(b.nudged, false);
});

test("contextReport: score 1-100 from pressure, yield, recalls and hygiene, with advice and a markdown download", () => {
	const full = { blocks: [], tokenSnapshot: { m1: 95_000 } };
	const bad = contextReport(full, [], 100_000);
	assert.ok(bad.score < 60);
	assert.equal(bad.sections[0].score < 40, true);
	assert.match(bad.advice.join(" "), /comprimi/i);
	const good = contextReport({ blocks: [{ blockId: "b1", summary: "x".repeat(400), active: true, compressedTokens: 9000 }], tokenSnapshot: { m1: 20_000 } }, [], 100_000);
	assert.ok(good.score > bad.score && good.score <= 100 && good.score >= 1);
	assert.match(good.markdown, /^# Analisi dell'uso del contesto/);
	assert.match(good.markdown, new RegExp(`Punteggio: ${good.score}/100`));
});

test("contextReport: few recalls stay neutral and flagged, net tokens and per-block balance are reported, limits are stated", () => {
	const rec = (blockId: string, verdict: string, tokens: number, nudged = false) => ({ blockId, verdict, tokens, nudged, tool: "decompress", target: blockId, why: "", note: "" }) as never;
	const st = { blocks: [{ blockId: "b1", summary: "x".repeat(400), active: true, compressedTokens: 9000 }, { blockId: "b2", summary: "y".repeat(400), active: true, compressedTokens: 4000 }], tokenSnapshot: { m1: 20_000 } };
	const stats = blockStats(st, [rec("b1", "utile", 300), rec("b1", "utile", 300), rec("b2", "utile", 9000)]);
	assert.equal(stats[0].status, "riassunto con perdite");
	assert.equal(stats[1].status, "in perdita");
	assert.ok(stats[1].net < 0);
	const r = contextReport(st, [], 100_000);
	assert.equal(r.reliability, "bassa");
	assert.equal(r.sections.length, 5);
	assert.equal(r.sections.reduce((sum, x) => sum + x.weight, 0), 100);
	assert.ok(r.sections.some((x) => x.name === "Token netti" && x.score === 100));
	assert.ok(r.limits.length >= 3);
	assert.match(r.markdown, /## Limiti di questa analisi/);
	assert.match(r.markdown, /## Blocchi/);
});

test("foldCosts: prefix rewrite after a fold, grouped per compress call, paid back or not before the next fold", () => {
	const turn = (n: number, write: number) => ({ type: "message", id: `t${n}`, timestamp: new Date(1_000_000 + n * 1000).toISOString(), message: { role: "assistant", content: [{ type: "text", text: "ok" }], usage: { cacheWrite: write } } });
	// 12 turns writing ~500 tokens, a fold before turn 1 (rewrite 20k), another before turn 8 (rewrite 20k) with 4 turns left.
	const writes = [500, 20_500, 500, 500, 500, 500, 500, 500, 20_500, 500, 500, 500];
	const list = writes.map((w, i) => turn(i, w));
	const mk = (id: string, at: number, original: number) => ({ blockId: id, summary: "x".repeat(400), tier: "1", active: true, compressedTokens: original, createdAt: 1_000_000 + at * 1000 - 500 });
	const folds = foldCosts({ blocks: [mk("b1", 1, 30_000), mk("b2", 1, 10_000), mk("b3", 8, 3_000)] }, list);
	assert.equal(folds.length, 2, "b1 and b2 share one request");
	assert.deepEqual(folds[0].blockIds, ["b1", "b2"]);
	assert.equal(folds[0].repay, 20_000);
	assert.equal(folds[0].turns, 7);
	assert.equal(folds[0].saved, 39_800);
	assert.ok(folds[0].paid, "39.8k saved per turn for 7 turns beats rewriting 20k (break-even 5.8)");
	assert.equal(folds[1].paid, false, "2.9k saved cannot repay a 20k rewrite in 4 turns");
	assert.deepEqual(foldCosts({ blocks: [mk("b1", 1, 30_000)] }, []), [], "no usage, no estimate");
});
