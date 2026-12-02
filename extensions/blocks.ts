/**
 * /blocks — a local web page that shows, live, what billion-context folded out of the session: the compress blocks
 * (topic, summary, size, nesting) and, on click, the original messages of a block (a read-only decompress: the
 * conversation is untouched). Costs no tokens: a command, no tool, nothing in the prompt.
 *
 * Also runs alone: `node extensions/blocks.ts [session.jsonl]` (no argument: follows the newest Pi session).
 *
 * The server listens on 127.0.0.1 only, every request needs the random token of the URL, and the Host header must be
 * the loopback address (no DNS rebinding). Session text reaches the page as JSON and is rendered with textContent.
 */
import { execFile } from "node:child_process";
import { randomBytes } from "node:crypto";
import { type FSWatcher, readdirSync, readFileSync, statSync, watch } from "node:fs";
import { createServer, type ServerResponse } from "node:http";
import { homedir } from "node:os";
import { basename, dirname, join } from "node:path";
import type { ExtensionAPI, ExtensionContext } from "@earendil-works/pi-coding-agent";

type Entry = { type?: string; id?: string; timestamp?: string; customType?: string; message?: { role?: string; toolName?: string; toolCallId?: string; content?: unknown; usage?: { cacheWrite?: number; cacheRead?: number; input?: number } } };
type Block = { blockId: string; topic?: string; summary?: string; tier?: string | number; active?: boolean; compressedTokens?: number; directBlockIds?: string[]; directMessageIds?: string[]; effectiveMessageIds?: string[]; createdAt?: number };
type State = { blocks?: Block[]; messageRefs?: { byRaw?: Record<string, string> }; tokenSnapshot?: Record<string, number> };
export type Part = { kind: "text" | "thinking" | "tool" | "result" | "image"; text: string };
export type Message = { id: string; role: string; label: string; parts: Part[] };
export type BlockView = { blockId: string; topic: string; summary: string; tier: string; active: boolean; tokens: number; messages: number; createdAt?: number; children: BlockView[] };

const ROLES = new Set(["user", "assistant", "toolResult"]);
const base = (ref: string) => ref.split("#")[0];

/** Blocks as a tree (a block absorbed by a later one sits under it), plus totals of the live context. */
export function blockTree(state: State, entries: readonly Entry[]) {
	const blocks = state.blocks ?? [];
	const byId = new Map(blocks.map((b) => [b.blockId, b]));
	const nested = new Set(blocks.flatMap((b) => b.directBlockIds ?? []));
	const view = (b: Block, seen: Set<string>): BlockView => ({
		blockId: b.blockId,
		topic: b.topic ?? b.blockId,
		summary: b.summary ?? "",
		tier: String(b.tier ?? 1),
		active: Boolean(b.active),
		tokens: Number(b.compressedTokens ?? 0),
		messages: new Set((b.effectiveMessageIds ?? []).map(base)).size,
		createdAt: b.createdAt === undefined ? undefined : Number(b.createdAt),
		children: (b.directBlockIds ?? []).filter((id) => byId.has(id) && !seen.has(id)).map((id) => view(byId.get(id) as Block, new Set([...seen, id]))),
	});
	const folded = new Set(blocks.filter((b) => b.active).flatMap((b) => (b.effectiveMessageIds ?? []).map(base)));
	const messages = entries.filter((e) => e.type === "message" && ROLES.has(e.message?.role ?? ""));
	return {
		blocks: blocks.filter((b) => !nested.has(b.blockId)).map((b) => view(b, new Set([b.blockId]))),
		active: blocks.filter((b) => b.active).length,
		total: blocks.length,
		compressedTokens: blocks.filter((b) => b.active).reduce((sum, b) => sum + Number(b.compressedTokens ?? 0), 0),
		live: messages.filter((e) => !folded.has(String(e.id))).length,
		messages: messages.length,
	};
}

export type Link = { from: string; to: string; kind: "absorbs" | "cites" | "theme"; why: string[] };

/** Distinctive words of a summary: paths, ids and numbers, or words of 6+ letters; message refs (m00012) excluded. */
const termsOf = (text: string) =>
	new Set((text.toLowerCase().match(/[a-zà-ù0-9_./-]+/g) ?? []).map((w) => w.replace(/^[./-]+|[./-]+$/g, "")).filter((w) => !/^m\d{5}$/.test(w) && (w.length >= 6 || (/[./_\d]/.test(w) && w.length >= 3))));

/** Tool-call boilerplate that shows up in any transcript: never evidence that a recall brought something new. */
const BOILERPLATE = /^(command|message|messages|decompress|blockid|search_context|toolcall|arguments|content|python3|include|import|nimport|dev\/null|json\.loads?|description|query|results?|service|thinking|assistant|toolresult|timeout|string|number|object|true|false|null|undefined|stdout|stderr|output)$/;

/**
 * Links between blocks for the graph view: "absorbs" (a block compressed an older one), "cites" (a summary names messages,
 * m00012, that sit in another block) and "theme" (rare words shared: 3, or 2 with a path/id/number; kept for the 2 strongest pairs per block).
 * A pair gets one line at most, the first kind found in that order.
 */
export function blockLinks(state: State): Link[] {
	const blocks = state.blocks ?? [];
	const refs = state.messageRefs?.byRaw ?? {};
	const links: Link[] = [];
	const linked = new Set<string>();
	const pair = (a: string, b: string) => (a < b ? `${a}|${b}` : `${b}|${a}`);
	const add = (from: string, to: string, kind: Link["kind"], why: string[]) => {
		if (from === to || linked.has(pair(from, to))) return;
		linked.add(pair(from, to));
		links.push({ from, to, kind, why });
	};
	const ids = new Set(blocks.map((b) => b.blockId));
	for (const b of blocks) for (const child of b.directBlockIds ?? []) if (ids.has(child)) add(b.blockId, child, "absorbs", []);
	const owner = new Map<string, string>();
	for (const b of blocks) for (const raw of b.directMessageIds ?? []) if (refs[base(raw)]) owner.set(refs[base(raw)], b.blockId);
	for (const b of blocks) {
		const cited = new Map<string, string[]>();
		for (const ref of new Set(b.summary?.match(/\bm\d{5}\b/g) ?? [])) {
			const to = owner.get(ref);
			if (to && to !== b.blockId) cited.set(to, [...(cited.get(to) ?? []), ref]);
		}
		for (const [to, why] of cited) add(b.blockId, to, "cites", why);
	}
	const terms = new Map(blocks.map((b) => [b.blockId, termsOf(`${b.topic ?? ""} ${b.summary ?? ""}`)]));
	const df = new Map<string, number>();
	for (const set of terms.values()) for (const t of set) df.set(t, (df.get(t) ?? 0) + 1);
	const cap = Math.max(2, Math.ceil(blocks.length * 0.2));
	const scored: { a: string; b: string; score: number; why: string[] }[] = [];
	for (let i = 0; i < blocks.length; i++)
		for (let j = i + 1; j < blocks.length; j++) {
			const [a, b] = [blocks[i].blockId, blocks[j].blockId];
			const shared = [...(terms.get(a) ?? [])].filter((t) => terms.get(b)?.has(t) && (df.get(t) ?? 0) <= cap);
			// Plain words alone are weak (installata, aggiornata): 3 of them, or at least one path/id/number.
			if (shared.length < 2 || (shared.length < 3 && !shared.some((t) => /[./_\d]/.test(t)))) continue;
			const score = shared.reduce((sum, t) => sum + Math.log(blocks.length / (df.get(t) ?? 1)), 0);
			scored.push({ a, b, score, why: shared.sort((x, y) => (df.get(x) ?? 0) - (df.get(y) ?? 0)).slice(0, 4) });
		}
	scored.sort((x, y) => y.score - x.score);
	const kept = new Map<string, number>();
	for (const s of scored) {
		if (linked.has(pair(s.a, s.b)) || ((kept.get(s.a) ?? 0) >= 2 && (kept.get(s.b) ?? 0) >= 2)) continue;
		kept.set(s.a, (kept.get(s.a) ?? 0) + 1);
		kept.set(s.b, (kept.get(s.b) ?? 0) + 1);
		add(s.a, s.b, "theme", s.why);
	}
	return links;
}

export type Verdict = "utile" | "nessun dato nuovo" | "non letto" | "vuoto" | "errore";
export type Recall = { at?: string; tool: "decompress" | "search_context" | "codemode"; target: string; blockId?: string; why: string; nudged: boolean; chars?: number; tokens?: number; sinceFold?: number; verdict: Verdict; note: string; fresh?: number; hits?: string[] };

/** New details the model must reuse afterwards for a recall to count as useful. */
const MIN_NEW = 2;
const RECALL_TOOLS = new Set(["decompress", "search_context"]);
const textOf = (message: Entry["message"]) => (Array.isArray(message?.content) ? (message.content as { type?: string; text?: string }[]).map((b) => (b?.type === "text" ? (b.text ?? "") : "")).join("\n") : typeof message?.content === "string" ? message.content : "");
const clip = (t: string, n: number) => (t.length > n ? `${t.slice(0, n - 1).trimEnd()}…` : t);

/**
 * Every time the model went back to folded material (decompress, search_context, or a codemode script calling them): when,
 * which block or query, why (its reasoning right before the call, or the user's last request), whether the recall-nudge pushed
 * it, and a heuristic verdict on whether it helped:
 * - "non letto": a block dumped to a file that no later step of the same run opened;
 * - "vuoto"/"errore": nothing found / the tool failed;
 * - "utile": the recalled text holds distinctive terms the block summary lacks and the model reused MIN_NEW (2) or more afterwards;
 * - "nessun dato nuovo": it read it, but the summary already had what it used.
 */
export function blockRecalls(state: State, entries: readonly Entry[]): Recall[] {
	const summaries = new Map((state.blocks ?? []).map((b) => [b.blockId, b.summary ?? ""]));
	const born = new Map((state.blocks ?? []).map((b) => [b.blockId, Number(b.createdAt) || 0]));
	const msgs = entries.filter((e) => (e.type === "message" && ROLES.has(e.message?.role ?? "")) || (e.type === "custom_message" && e.customType === "recall-nudge"));
	const out: Recall[] = [];
	let user = "", nudged = false;
	for (let i = 0; i < msgs.length; i++) {
		const e = msgs[i];
		if (e.type === "custom_message") { nudged = true; continue; }
		if (e.message?.role === "user") { user = textOf(e.message); nudged = false; continue; }
		if (e.message?.role !== "assistant" || !Array.isArray(e.message.content)) continue;
		const content = e.message.content as { type?: string; id?: string; name?: string; arguments?: Record<string, unknown>; thinking?: string; text?: string }[];
		const reason = content.find((b) => b.type === "thinking" && b.thinking)?.thinking ?? content.find((b) => b.type === "text" && b.text)?.text ?? "";
		for (const call of content) {
			if (call.type !== "toolCall") continue;
			const args = call.arguments ?? {};
			const code = call.name === "codemode" && typeof args.code === "string" ? args.code : "";
			if (!RECALL_TOOLS.has(call.name ?? "") && !/\b(decompress|search_context)\b/.test(code)) continue;
			const tool = (RECALL_TOOLS.has(call.name ?? "") ? call.name : "codemode") as Recall["tool"];
			const target = tool === "search_context" ? String(args.query ?? "") : tool === "decompress" ? String(args.blockId ?? "") : (/\b(b\d+)\b/.exec(code)?.[1] ?? clip(code.replace(/\s+/g, " "), 80));
			const blockId = /^b\d+$/.test(target) ? target : undefined;
			const recall: Recall = { at: e.timestamp, tool, target, blockId, why: clip((reason || user).replace(/\s+/g, " ").trim(), 300), nudged, verdict: "errore", note: "" };
			// How long the block lived folded before the model went back to it.
			const when = Date.parse(e.timestamp ?? ""), since = blockId ? born.get(blockId) : 0;
			if (since && Number.isFinite(when) && when >= since) recall.sinceFold = when - since;
			// The run goes on until the next user message.
			let end = i + 1;
			while (end < msgs.length && !(msgs[end].type === "message" && msgs[end].message?.role === "user")) end++;
			const run = msgs.slice(i + 1, end).filter((m) => m.type === "message");
			const res = run.find((m) => m.message?.role === "toolResult" && m.message.toolCallId === call.id);
			const body = textOf(res?.message);
			recall.chars = Number(/\((\d+) items, (\d+) chars\)/.exec(body)?.[2]) || body.length || undefined;
			// Tokens this recall put back into the context: the result, plus the dump when a later step opened it.
			recall.tokens = Math.ceil(body.length / 4);
			if (!res || /^(error|errore)\b|not found|does not exist|no such/i.test(body.trim().slice(0, 200))) { recall.note = res ? clip(body.trim(), 120) : "nessuna risposta"; out.push(recall); continue; }
			if (!body.trim() || /\bno (results|matches)\b|0 results/i.test(body)) { recall.verdict = "vuoto"; recall.note = "nessun risultato"; out.push(recall); continue; }
			// Where the recalled text sits: the result itself, or (dump to a file) the later steps that opened the dump.
			const dump = /acp-decompress\/([\w.-]+\.txt)/.exec(body)?.[1];
			let recalled = body, after = run.slice(run.indexOf(res) + 1);
			if (dump) {
				const readers = new Set<string>();
				let first = -1;
				after.forEach((m, k) => {
					if (m.message?.role !== "assistant" || !Array.isArray(m.message.content)) return;
					for (const b of m.message.content as { type?: string; id?: string; arguments?: unknown }[]) if (b.type === "toolCall" && b.id && JSON.stringify(b.arguments ?? {}).includes(dump.split("-")[0] + "-")) { readers.add(b.id); if (first < 0) first = k; }
				});
				if (!readers.size) { recall.verdict = "non letto"; recall.note = "il blocco è stato scritto su file ma nessun passo l'ha aperto"; out.push(recall); continue; }
				recalled = after.filter((m) => m.message?.role === "toolResult" && readers.has(String(m.message.toolCallId))).map((m) => textOf(m.message)).join("\n");
				after = after.slice(first + 1);
				recall.tokens += Math.ceil(recalled.length / 4);
			}
			// A search hit repeats summaries the model already saw: only terms in none of them count as new.
			const known = termsOf(blockId ? (summaries.get(blockId) ?? "") : [...summaries.values()].join("\n"));
			// Words the model wrote in the call itself or in its reason are not news either.
			const own = termsOf(`${JSON.stringify(args)} ${reason} ${user}`);
			const fresh = [...termsOf(recalled)].filter((t) => !known.has(t) && !own.has(t) && !BOILERPLATE.test(t));
			const used = new Set(termsOf(after.map((m) => (m.message?.role === "assistant" ? JSON.stringify(m.message.content).replace(/\\[nrt]/g, " ") : "")).join("\n")));
			const hit = fresh.filter((t) => used.has(t));
			recall.fresh = fresh.length; recall.hits = hit.slice(0, 12);
			if (hit.length >= MIN_NEW) { recall.verdict = "utile"; recall.note = `ha usato ${hit.length} dettagli assenti dal riassunto: ${hit.slice(0, 4).join(", ")}`; }
			else { recall.verdict = "nessun dato nuovo"; recall.note = "il riassunto bastava, o il modello non ha usato il richiamo"; }
			out.push(recall);
		}
	}
	return out.slice(-300);
}

export type BlockStat = { blockId: string; topic: string; active: boolean; original: number; summary: number; saved: number; recalls: number; useful: number; selfStarted: number; cost: number; net: number; firstAfter?: number; status: "mai richiamato" | "ripagato" | "richiamato per niente" | "in perdita" | "riassunto con perdite" };

/**
 * Per block: what folding saved (original tokens minus summary tokens), what going back to it cost (tokens of every recall),
 * and the balance. "riassunto con perdite": 2+ recalls brought facts the summary lacks. "in perdita": recalls cost more than
 * the fold saved. "richiamato per niente": recalled, never useful. "mai richiamato": the summary was enough (or nobody asked).
 */
export function blockStats(state: State, recalls: readonly Recall[]): BlockStat[] {
	return (state.blocks ?? []).map((b) => {
		const mine = recalls.filter((r) => r.blockId === b.blockId);
		const original = Number(b.compressedTokens ?? 0), summary = Math.ceil((b.summary ?? "").length / 4);
		const cost = mine.reduce((sum, r) => sum + (r.tokens ?? 0), 0), useful = mine.filter((r) => r.verdict === "utile").length;
		const saved = Math.max(0, original - summary), net = saved - cost;
		const status: BlockStat["status"] = !mine.length ? "mai richiamato" : useful >= 2 ? "riassunto con perdite" : net < 0 ? "in perdita" : useful ? "ripagato" : "richiamato per niente";
		const firsts = mine.map((r) => r.sinceFold).filter((n): n is number => n !== undefined);
		return { blockId: b.blockId, topic: b.topic ?? "", active: Boolean(b.active), original, summary, saved, recalls: mine.length, useful, selfStarted: mine.filter((r) => !r.nudged).length, cost, net, firstAfter: firsts.length ? Math.min(...firsts) : undefined, status };
	});
}

/** Anthropic prompt-cache prices relative to plain input: a write costs 1.25×, a read 0.1×. */
const PRICE_WRITE = 1.25, PRICE_READ = 0.1;

export type FoldCost = { blockIds: string[]; at?: string; saved: number; repay: number; turns: number; breakeven: number | null; paid: boolean; savedUnits: number; costUnits: number };

/**
 * Cache cost of folding. A fold rewrites the prompt prefix after the folded range: the first request after it writes far more
 * cache than a normal turn. repay = that request's cache write minus the session's median write (the new content of a typical
 * turn). Folds made by the same compress call share one request and are grouped. Break-even, in input-token units:
 * (write−read)·repay against (saved tokens)·read per turn; `paid` says whether the turns up to the next fold (or the end) reached it.
 * Needs usage on the assistant entries; without it the list is empty.
 */
export function foldCosts(state: State, entries: readonly Entry[]): FoldCost[] {
	const reqs = entries.filter((e) => e.type === "message" && e.message?.role === "assistant" && e.message.usage).map((e) => ({ t: Date.parse(e.timestamp ?? ""), write: Number(e.message?.usage?.cacheWrite ?? 0) }));
	if (!reqs.length) return [];
	const sorted = reqs.map((r) => r.write).sort((a, b) => a - b);
	const typical = sorted[Math.floor(sorted.length / 2)];
	const groups = new Map<number, Block[]>();
	for (const b of state.blocks ?? []) {
		const idx = reqs.findIndex((r) => r.t >= Number(b.createdAt ?? Infinity));
		if (idx >= 0) groups.set(idx, [...(groups.get(idx) ?? []), b]);
	}
	const order = [...groups.keys()].sort((a, b) => a - b);
	return order.map((idx, n) => {
		const bs = groups.get(idx) ?? [];
		const saved = bs.reduce((sum, b) => sum + Math.max(0, Number(b.compressedTokens ?? 0) - Math.ceil((b.summary ?? "").length / 4)), 0);
		const repay = Math.max(0, reqs[idx].write - typical);
		const turns = (order[n + 1] ?? reqs.length) - idx;
		const costUnits = (PRICE_WRITE - PRICE_READ) * repay, savedUnits = saved * PRICE_READ * turns;
		const breakeven = saved > 0 ? costUnits / (saved * PRICE_READ) : null;
		return { blockIds: bs.map((b) => b.blockId), at: new Date(reqs[idx].t).toISOString(), saved, repay, turns, breakeven, paid: breakeven !== null && turns >= breakeven, savedUnits, costUnits };
	});
}

export type Section = { name: string; weight: number; score: number; finding: string; advice?: string; sure?: boolean };
export type Report = { at: string; file?: string; score: number; grade: string; reliability: "bassa" | "media" | "alta"; metrics: Record<string, number>; sections: Section[]; blocks: BlockStat[]; advice: string[]; limits: string[]; markdown: string };

const clamp = (n: number) => Math.max(0, Math.min(100, Math.round(n)));
const lerp = (x: number, x0: number, x1: number, y0: number, y1: number) => y0 + ((Math.max(x0, Math.min(x1, x)) - x0) / (x1 - x0)) * (y1 - y0);
const k = (n: number) => (Math.abs(n) >= 1000 ? `${(n / 1000).toFixed(1).replace(".", ",")}k` : String(Math.round(n)));
const span = (ms: number) => (ms < 60_000 ? `${Math.round(ms / 1000)} s` : ms < 3_600_000 ? `${Math.round(ms / 60_000)} min` : `${(ms / 3_600_000).toFixed(1).replace(".", ",")} h`);
/** Fewer recalls than this say nothing about the folds: the recall parts stay neutral and the report says so. */
const MIN_RECALLS = 5;

/**
 * Live analysis of how the context was used. Five weighted parts, each its own number so a good one cannot hide a bad one:
 * pressure (25: live tokens vs the limit), compression yield (15: original tokens per summary token), recalls (25: how many
 * helped, see blockRecalls; neutral under MIN_RECALLS), net tokens (20: what the folds saved against what the recalls cost) and
 * block hygiene (15: empty summaries, too many small active blocks). A high yield with useful recalls means summaries that lose
 * facts: that is flagged per block, not averaged away. Heuristic, not a measurement of answer quality; `reliability` says how much
 * data stands behind it, and `limits` lists what the numbers do not see.
 */
export function contextReport(state: State, entries: readonly Entry[], limit = 100_000, file?: string, now = new Date()): Report {
	const blocks = state.blocks ?? [];
	const active = blocks.filter((b) => b.active);
	const live = liveTokens(state);
	const pressure = limit > 0 ? live / limit : 0;
	const original = active.reduce((sum, b) => sum + Number(b.compressedTokens ?? 0), 0);
	const summaryTokens = active.reduce((sum, b) => sum + Math.ceil((b.summary ?? "").length / 4), 0);
	const yieldRatio = summaryTokens ? original / summaryTokens : 0;
	const recalls = blockRecalls(state, entries);
	const stats = blockStats(state, recalls);
	const count = (v: Verdict) => recalls.filter((r) => r.verdict === v).length;
	const pct = (n: number) => `${Math.round(n * 100)}%`;
	const sections: Section[] = [];

	const p = pressure <= 0.6 ? 100 : pressure <= 0.85 ? lerp(pressure, 0.6, 0.85, 100, 50) : lerp(pressure, 0.85, 1, 50, 0);
	sections.push({ name: "Pressione del contesto", weight: 25, score: clamp(p), sure: true, finding: `${k(live)} di ${k(limit)} token (${pct(pressure)}); il prompt di sistema e il ragionamento non sono contati.`,
		advice: pressure > 0.6 ? (active.length ? "Il contesto è pieno: comprimi gli ultimi passi conclusi prima di proseguire." : "Il contesto cresce senza compressione: comprimi i passi conclusi.") : undefined });

	let y: number, yf: string, ya: string | undefined;
	if (!active.length) { y = pressure > 0.6 ? 0 : 100; yf = pressure > 0.6 ? "Nessun blocco attivo con il contesto già alto." : "Nessun blocco: finora non serviva."; ya = pressure > 0.6 ? "Comprimi: il contesto è alto e non c'è nulla di compresso." : undefined; }
	else { y = clamp(lerp(yieldRatio, 1, 8, 0, 100)); yf = `${original.toLocaleString("it-IT")} token originali diventati ${summaryTokens.toLocaleString("it-IT")} (${yieldRatio.toFixed(1)}×). Una resa alta è buona solo se i richiami non trovano dati mancanti.`; ya = yieldRatio < 4 ? "I riassunti sono lunghi rispetto a ciò che sostituiscono: più densi, o comprimi intervalli più grandi." : undefined; }
	sections.push({ name: "Resa della compressione", weight: 15, score: clamp(y), sure: true, finding: yf, advice: ya });

	const enough = recalls.length >= MIN_RECALLS;
	const selfStarted = recalls.filter((x) => !x.nudged).length;
	let r: number, rf: string, ra: string | undefined;
	if (!recalls.length) { r = 70; rf = active.length ? "Nessun richiamo: o i riassunti bastano, o il modello non ha mai cercato nei blocchi (non lo distinguo)." : "Nessun richiamo (nessun blocco da richiamare)."; ra = active.length ? "Se il modello ha risposto «non so» su fatti compressi, controlla che cerchi con search_context." : undefined; }
	else {
		const good = count("utile"), meh = count("nessun dato nuovo"), waste = count("non letto") + count("vuoto") + count("errore");
		const raw = clamp(((good + 0.5 * meh) / recalls.length) * 100);
		r = enough ? raw : 70;
		rf = `${recalls.length} richiami: ${good} utili, ${meh} senza dati nuovi, ${count("non letto")} non letti, ${count("vuoto")} vuoti, ${count("errore")} in errore; ${selfStarted} partiti dal modello, ${recalls.length - selfStarted} dopo la spinta.${enough ? "" : ` Campione di ${recalls.length} su ${MIN_RECALLS} necessari: punteggio neutro (${raw} se contasse).`}`;
		const advice: string[] = [];
		if (count("non letto")) advice.push(`${count("non letto")} blocchi decompressi su file e mai aperti: sono costati una chiamata per niente; meglio cercare prima con search_context.`);
		if (meh > good) advice.push("Molti richiami non aggiungono nulla al riassunto: i riassunti contengono già l'essenziale, o la richiesta era troppo larga.");
		if (waste > recalls.length / 3) advice.push("Troppi richiami a vuoto o in errore: usa termini più precisi nella ricerca.");
		if (enough && selfStarted < recalls.length / 2) advice.push(`Solo ${selfStarted} richiami su ${recalls.length} sono partiti dal modello: senza la spinta non cerca nei blocchi, e i fatti compressi restano persi.`);
		ra = advice.join(" ") || undefined;
	}
	sections.push({ name: "Utilità dei richiami", weight: 25, score: clamp(r), sure: enough, finding: rf, advice: ra });

	const saved = stats.filter((b) => b.active).reduce((sum, b) => sum + b.saved, 0);
	const cost = recalls.reduce((sum, x) => sum + (x.tokens ?? 0), 0);
	const lossy = stats.filter((b) => b.status === "riassunto con perdite" || b.status === "in perdita");
	const folds = foldCosts(state, entries);
	const unpaid = folds.filter((f) => !f.paid);
	let n: number, nf: string, na: string | undefined;
	if (!active.length) { n = 100; nf = "Nessun blocco attivo: niente da pareggiare."; }
	else {
		const ratio = saved > 0 ? cost / saved : 1;
		nf = `Le compressioni hanno risparmiato ${k(saved)} token; i richiami ne hanno rimessi nel contesto ${k(cost)} (${pct(Math.min(ratio, 9.99))} del risparmio). Netto: ${saved - cost >= 0 ? "+" : "−"}${k(Math.abs(saved - cost))}.`;
		if (folds.length) {
			// Cache-aware balance in input-token units: reads of the shorter prefix saved, against the prefix rewrite and the recalled text written once.
			const gain = folds.reduce((sum, f) => sum + f.savedUnits, 0), pay = folds.reduce((sum, f) => sum + f.costUnits, 0) + cost * PRICE_WRITE;
			const ur = gain > 0 ? pay / gain : 1;
			n = clamp(lerp(ur, 0.1, 1, 100, 0));
			nf += ` In cache: ${folds.length} compressioni, riscrittura del prefisso ${k(folds.reduce((sum, f) => sum + f.repay, 0))} token; in unità di input il risparmio è ${k(gain)} contro ${k(pay)} di costo${unpaid.length ? `; ${unpaid.length} non ancora ripagate prima della compressione successiva` : ""}.`;
			if (unpaid.length) na = `${unpaid.map((f) => f.blockIds.join("+")).join(", ")}: la compressione costa più cache di quanta ne risparmia prima della successiva; comprimi meno spesso e interi intervalli.`;
		} else {
			n = clamp(lerp(ratio, 0.1, 1, 100, 0));
			nf += " Il costo in cache non è calcolabile: la sessione non ha i dati di utilizzo.";
		}
		if (lossy.length) na = `${lossy.map((b) => b.blockId).join(", ")}: ${lossy.length > 1 ? "riassunti che perdono" : "riassunto che perde"} fatti o richiami più cari del risparmio; riscrivi con valori, percorsi e decisioni.${na ? ` ${na}` : ""}`;
		else if (cost > saved && !na) na = "I richiami costano più di quanto la compressione ha risparmiato: comprimi meno, o riassumi con più dettagli.";
	}
	sections.push({ name: "Token netti", weight: 20, score: clamp(n), sure: Boolean(active.length), finding: nf, advice: na });

	const empty = active.filter((b) => (b.summary ?? "").trim().length < 80).length;
	const small = active.filter((b) => Number(b.compressedTokens ?? 0) < 1500).length;
	const never = stats.filter((b) => b.active && b.status === "mai richiamato").length;
	let h = 100 - empty * 25 - Math.max(0, active.length - 8) * 6 - Math.max(0, small - 3) * 8;
	const hf = `${active.length} blocchi attivi, ${empty} con riassunto quasi vuoto, ${small} piccoli (<1,5k token), ${never} mai richiamati.`;
	const ha = empty ? "Riassunti troppo corti: perdono fatti, riscrivili con valori, percorsi e decisioni." : small > 3 ? "Troppi blocchi piccoli (<1,5k token): accorpali in uno più grande." : active.length > 8 ? `${active.length} blocchi attivi: accorpa i più vecchi in un blocco di livello superiore (non misurato: l'annidamento ha un costo di cache).` : undefined;
	sections.push({ name: "Igiene dei blocchi", weight: 15, score: clamp(h), sure: true, finding: hf, advice: ha });

	const score = Math.max(1, clamp(sections.reduce((sum, x) => sum + (x.score * x.weight) / 100, 0)));
	const grade = score >= 85 ? "ottimo" : score >= 70 ? "buono" : score >= 50 ? "migliorabile" : "scarso";
	const reliability: Report["reliability"] = recalls.length >= 15 && active.length >= 3 ? "alta" : enough ? "media" : "bassa";
	const advice = sections.flatMap((x) => (x.advice ? [x.advice] : []));
	const limits = [
		"«Utile» è un'euristica sulle parole nuove riusate dal modello; non è stata validata su richiami etichettati a mano.",
		"Pesi e soglie (60% di pressione, 8 blocchi, 1,5k token, 4× e 8× di resa) sono scelti a mano, non calibrati.",
		"Non vede i «non so» su fatti compressi né la qualità delle risposte; un riassunto che perde fatti senza che nessuno li chieda resta invisibile.",
		"Il costo dei richiami è stimato a 4 caratteri per token; il costo in cache delle compressioni è stimato dalla scrittura di cache della prima richiesta dopo la compressione meno la scrittura mediana, con prezzi 1,25× e 0,1×.",
	];
	const metrics = { liveTokens: live, limit, pressure: Math.round(pressure * 100) / 100, activeBlocks: active.length, totalBlocks: blocks.length, originalTokens: original, summaryTokens, savedTokens: saved, recallTokens: cost, recalls: recalls.length, recallsUseful: count("utile"), recallsSelfStarted: selfStarted, folds: folds.length, foldsUnpaid: unpaid.length, foldRepayTokens: folds.reduce((sum, f) => sum + f.repay, 0) };
	const at = now.toISOString();
	const markdown = [
		"# Analisi dell'uso del contesto", "", `- Data: ${at}`, ...(file ? [`- Sessione: ${file}`] : []), `- **Punteggio: ${score}/100 (${grade})** · affidabilità ${reliability} (${recalls.length} richiami, ${active.length} blocchi attivi)`, "",
		"## Parti", "", "| Parte | Peso | Punti | Esito |", "|---|---|---|---|",
		...sections.map((x) => `| ${x.name} | ${x.weight} | ${x.score}${x.sure === false ? " (neutro)" : ""} | ${x.finding} |`), "",
		"## Come migliorare", "", ...(advice.length ? advice.map((a) => `- ${a}`) : ["- Niente da correggere."]), "",
		"## Blocchi", "", ...(stats.length ? ["| Blocco | Stato | Risparmio | Richiami (utili, dal modello) | Costo | Netto | Primo richiamo dopo |", "|---|---|---|---|---|---|---|", ...stats.map((b) => `| ${b.blockId} ${b.topic}${b.active ? "" : " (assorbito)"} | ${b.status} | ${k(b.saved)} | ${b.recalls} (${b.useful}, ${b.selfStarted}) | ${k(b.cost)} | ${b.net >= 0 ? "+" : "−"}${k(Math.abs(b.net))} | ${b.firstAfter === undefined ? "–" : span(b.firstAfter)} |`)] : ["Nessun blocco."]), "",
		"## Richiami", "", ...(recalls.length ? recalls.map((c) => `- ${c.at ?? "?"} · ${c.tool} ${c.target} · ${c.verdict}${c.nudged ? " · dopo spinta" : ""}${c.tokens ? ` · ${k(c.tokens)} tok` : ""}${c.sinceFold !== undefined ? ` · ${span(c.sinceFold)} dopo la compressione` : ""}\n  - perché: ${c.why}${c.note ? `\n  - ${c.note}` : ""}`) : ["Nessuno."]), "",
		"## Limiti di questa analisi", "", ...limits.map((l) => `- ${l}`), "",
	].join("\n");
	return { at, file, score, grade, reliability, metrics, sections, blocks: stats, advice, limits, markdown };
}

function parts(entry: Entry): Part[] {
	const content = entry.message?.content;
	if (typeof content === "string") return [{ kind: entry.message?.role === "toolResult" ? "result" : "text", text: content }];
	if (!Array.isArray(content)) return [];
	const out: Part[] = [];
	for (const block of content as { type?: string; text?: string; thinking?: string; name?: string; arguments?: unknown }[]) {
		if (block?.type === "text" && block.text) out.push({ kind: entry.message?.role === "toolResult" ? "result" : "text", text: block.text });
		else if (block?.type === "thinking" && block.thinking) out.push({ kind: "thinking", text: block.thinking });
		else if (block?.type === "toolCall") out.push({ kind: "tool", text: `${block.name ?? "?"} ${JSON.stringify(block.arguments ?? {})}` });
		else if (block?.type === "image") out.push({ kind: "image", text: "[immagine]" });
	}
	return out;
}

const toMessage = (e: Entry): Message => ({ id: String(e.id), role: e.message?.role ?? "?", label: e.message?.role === "toolResult" ? (e.message.toolName ?? "tool") : (e.message?.role ?? "?"), parts: parts(e) });

/** The original messages a block folded, in session order; `live` gives the messages no active block folds. */
export function blockMessages(state: State, entries: readonly Entry[], blockId: string): Message[] | undefined {
	const blocks = state.blocks ?? [];
	if (blockId === "live") {
		const folded = new Set(blocks.filter((b) => b.active).flatMap((b) => (b.effectiveMessageIds ?? []).map(base)));
		return entries.filter((e) => e.type === "message" && ROLES.has(e.message?.role ?? "") && !folded.has(String(e.id))).map(toMessage);
	}
	const block = blocks.find((b) => b.blockId === blockId);
	if (!block) return undefined;
	const ids = new Set((block.effectiveMessageIds ?? []).map(base));
	return entries.filter((e) => e.type === "message" && ids.has(String(e.id))).map(toMessage);
}

/** Session and sidecar, parsed once per change (keyed by mtime and size of both files). */
const cache = new Map<string, { key: string; entries: Entry[]; state: State }>();
function load(file: string): { entries: Entry[]; state: State } {
	const stamp = (path: string) => {
		try {
			const s = statSync(path);
			return `${s.mtimeMs}:${s.size}`;
		} catch {
			return "-";
		}
	};
	const key = `${stamp(file)}|${stamp(`${file}.acp.json`)}`;
	const hit = cache.get(file);
	if (hit?.key === key) return hit;
	let entries: Entry[] = [];
	let state: State = {};
	try {
		entries = readFileSync(file, "utf8").split("\n").flatMap((line) => {
			try {
				return line ? [JSON.parse(line) as Entry] : [];
			} catch {
				return [];
			}
		});
	} catch {
		/* not written yet */
	}
	try {
		state = JSON.parse(readFileSync(`${file}.acp.json`, "utf8")) as State;
	} catch {
		/* no compression yet */
	}
	cache.clear();
	const value = { key, entries, state };
	cache.set(file, value);
	return value;
}

export async function startServer(sessionFile: () => string | undefined, port = 0): Promise<{ url: string; close: () => Promise<void> }> {
	const token = randomBytes(16).toString("hex");
	const streams = new Set<ServerResponse>();
	const watchers = new Map<ServerResponse, FSWatcher>();
	let graphLib: Buffer | undefined;
	const json = (res: ServerResponse, status: number, body: unknown) => {
		res.writeHead(status, { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" });
		res.end(JSON.stringify(body));
	};
	const server = createServer((req, res) => {
		const url = new URL(req.url ?? "/", "http://127.0.0.1");
		const address = server.address();
		const ownPort = typeof address === "object" && address ? address.port : 0;
		if (url.searchParams.get("t") !== token || (req.headers.host !== `127.0.0.1:${ownPort}` && req.headers.host !== `localhost:${ownPort}`)) {
			res.writeHead(403).end("forbidden");
			return;
		}
		const file = sessionFile();
		if (url.pathname === "/") {
			res.writeHead(200, { "content-type": "text/html; charset=utf-8", "cache-control": "no-store", "content-security-policy": "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'unsafe-inline'" });
			res.end(PAGE.replace("__TOKEN__", token));
			return;
		}
		if (url.pathname === "/force-graph.js") {
			// Read on first request only: the page may never open the graph tab.
			graphLib ??= readFileSync(new URL("./vendor/force-graph.min.js", import.meta.url));
			res.writeHead(200, { "content-type": "text/javascript; charset=utf-8", "cache-control": "max-age=86400" });
			res.end(graphLib);
			return;
		}
		if (url.pathname === "/api/report") {
			if (!file) return json(res, 200, null);
			const { entries, state } = load(file);
			return json(res, 200, contextReport(state, entries, acpLimit(), file));
		}
		if (url.pathname === "/api/state") {
			if (!file) return json(res, 200, { file: null, blocks: [], active: 0, total: 0, compressedTokens: 0, live: 0, messages: 0, links: [], recalls: [], stats: [] });
			const { entries, state } = load(file);
			const recalls = blockRecalls(state, entries);
			return json(res, 200, { file, ...blockTree(state, entries), links: blockLinks(state), recalls, stats: blockStats(state, recalls) });
		}
		const match = /^\/api\/block\/([\w-]+)$/.exec(url.pathname);
		if (match && file) {
			const { entries, state } = load(file);
			const messages = blockMessages(state, entries, match[1]);
			return messages ? json(res, 200, { blockId: match[1], messages }) : json(res, 404, { error: "blocco non trovato" });
		}
		if (url.pathname === "/events") {
			res.writeHead(200, { "content-type": "text/event-stream", "cache-control": "no-store", connection: "keep-alive" });
			res.write(": ok\n\n");
			streams.add(res);
			// Event-driven: a watch on the session's folder, debounced; no polling.
			if (file) {
				let timer: NodeJS.Timeout | undefined;
				const names = new Set([basename(file), `${basename(file)}.acp.json`]);
				try {
					const watcher = watch(dirname(file), (_event, name) => {
						if (name && !names.has(String(name))) return;
						clearTimeout(timer);
						timer = setTimeout(() => res.write("event: change\ndata: {}\n\n"), 150);
					});
					watchers.set(res, watcher);
				} catch {
					/* the page still refreshes by hand */
				}
			}
			req.on("close", () => {
				streams.delete(res);
				watchers.get(res)?.close();
				watchers.delete(res);
			});
			return;
		}
		res.writeHead(404).end("not found");
	});
	await new Promise<void>((resolve, reject) => {
		server.once("error", reject);
		server.listen(port, "127.0.0.1", () => resolve());
	});
	const address = server.address();
	const url = `http://127.0.0.1:${typeof address === "object" && address ? address.port : port}/?t=${token}`;
	return {
		url,
		close: () =>
			new Promise<void>((resolve) => {
				for (const res of streams) res.end();
				for (const watcher of watchers.values()) watcher.close();
				server.closeAllConnections?.();
				server.close(() => resolve());
			}),
	};
}

function openBrowser(url: string) {
	if (process.env.PI_BLOCCHI_NO_OPEN === "1") return;
	// Windows: `explorer <url>` opens File Explorer when the URL has a query string; FileProtocolHandler always uses the default browser.
	const [command, args] =
		process.platform === "darwin"
			? ["open", [url]]
			: process.platform === "win32"
				? ["rundll32", ["url.dll,FileProtocolHandler", url]]
				: ["xdg-open", [url]];
	try {
		execFile(command, args, () => {}).unref();
	} catch {
		/* the URL is shown anyway */
	}
}

/** Side panel line: is billion-context loaded (its `compress` tool exists) and how much it holds in active blocks. */
export function compressionStatus(loaded: boolean, state: State, limit = 100_000, systemTokens = 0): string {
	if (!loaded) return "spento · rilancia install.sh";
	const active = (state.blocks ?? []).filter((b) => b.active);
	const k = (n: number) => `${Math.round(n / 1000)}k`;
	const ctx = `${k(liveTokens(state) + systemTokens)}/${k(limit)}`;
	if (!active.length) return `attivo · ${ctx} · nessun blocco`;
	const tokens = active.reduce((sum, b) => sum + Number(b.compressedTokens ?? 0), 0);
	return `attivo · ${ctx} · ${active.length === 1 ? "1 blocco" : `${active.length} blocchi`} · ${k(tokens)} compressi`;
}

/**
 * Conversation tokens billion-context sees: per-message counts of the last turn (tokenSnapshot, thinking included) for
 * messages no active block covers, plus the block summaries. Its nudges add the system prompt (chars/4) and compare with modelContextLimit.
 */
export function liveTokens(state: State): number {
	const refs = state.messageRefs?.byRaw ?? {};
	const active = (state.blocks ?? []).filter((b) => b.active);
	const covered = new Set(active.flatMap((b) => (b.effectiveMessageIds ?? []).map((id) => refs[id])));
	let tokens = 0;
	for (const [ref, n] of Object.entries(state.tokenSnapshot ?? {})) if (!covered.has(ref)) tokens += n;
	for (const b of active) tokens += Math.ceil((b.summary ?? "").length / 4);
	return tokens;
}

/** modelContextLimit from ~/.pi/acp.json (written by scripts/setup.mjs), 100k when missing. */
function acpLimit(): number {
	try {
		return Number(JSON.parse(readFileSync(join(homedir(), ".pi", "acp.json"), "utf8")).modelContextLimit) || 100_000;
	} catch {
		return 100_000;
	}
}

export default function blocks(pi: ExtensionAPI) {
	let server: { url: string; close: () => Promise<void> } | undefined;
	let current: ExtensionContext | undefined;
	// Only the small .acp.json is read, at session start and after each agent run (when blocks can change).
	let limit: number | undefined;
	const showStatus = (ctx: ExtensionContext) => {
		const loaded = pi.getAllTools?.().some((tool) => tool.name === "compress") ?? false;
		let state: State = {};
		const file = ctx.sessionManager.getSessionFile?.();
		try {
			if (loaded && file) state = JSON.parse(readFileSync(`${file}.acp.json`, "utf8")) as State;
		} catch {
			/* no blocks yet */
		}
		limit ??= acpLimit();
		const system = (ctx as { getSystemPrompt?: () => unknown }).getSystemPrompt?.();
		ctx.ui.setStatus?.("billion-context", compressionStatus(loaded, state, limit, typeof system === "string" ? Math.ceil(system.length / 4) : 0));
	};
	pi.on("session_start", (_event, ctx) => showStatus(ctx));
	pi.on("agent_end", (_event, ctx) => showStatus(ctx));
	pi.registerCommand("blocks", {
		description: "Apri nel browser i blocchi della memoria compressa, aggiornati in tempo reale (clic per decomprimere)",
		handler: async (_args, ctx) => {
			current = ctx;
			if (!ctx.sessionManager.getSessionFile?.()) return ctx.ui.notify("Sessione non salvata: non ci sono blocchi da mostrare.", "warning");
			server ??= await startServer(() => current?.sessionManager.getSessionFile?.());
			openBrowser(server.url);
			ctx.ui.notify(`Blocchi della memoria: ${server.url}`, "info");
		},
	});
	pi.on("session_shutdown", async () => {
		const open = server;
		server = undefined;
		current = undefined;
		await open?.close();
	});
}

/** Newest Pi session file, for the standalone command. Re-resolved at most every 2 s. */
function newestSession(root = join(homedir(), ".pi", "agent", "sessions")): string | undefined {
	let best: { path: string; mtime: number } | undefined;
	try {
		for (const dir of readdirSync(root, { withFileTypes: true })) {
			if (!dir.isDirectory()) continue;
			for (const name of readdirSync(join(root, dir.name))) {
				if (!name.endsWith(".jsonl")) continue;
				const path = join(root, dir.name, name);
				const mtime = statSync(path).mtimeMs;
				if (!best || mtime > best.mtime) best = { path, mtime };
			}
		}
	} catch {
		/* no sessions yet */
	}
	return best?.path;
}

if (import.meta.main) {
	const fixed = process.argv[2];
	let found = { at: 0, path: undefined as string | undefined };
	const file = () => {
		if (fixed) return fixed;
		if (Date.now() - found.at > 2000) found = { at: Date.now(), path: newestSession() };
		return found.path;
	};
	const server = await startServer(file, Number(process.env.PI_BLOCCHI_PORT ?? 0));
	console.log(`Blocchi della memoria: ${server.url}\nSessione: ${file() ?? "(nessuna)"}${fixed ? "" : " (segue la più recente)"}\nCtrl+C per chiudere.`);
	openBrowser(server.url);
}

const PAGE = `<!doctype html>
<html lang="it">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Blocchi della memoria</title>
<style>
:root { --bg:#0d0f1a; --panel:#151827; --line:#262a40; --text:#e6e8f2; --dim:#8b90ab; --accent:#7ee0ff; --pink:#ff7ad9; --green:#7dffa8; --amber:#ffd27a; }
* { box-sizing:border-box; }
body { margin:0; background:var(--bg); color:var(--text); font:14px/1.5 ui-sans-serif, system-ui, -apple-system, sans-serif; }
header { position:sticky; top:0; z-index:2; background:rgba(13,15,26,.94); backdrop-filter:blur(6px); border-bottom:1px solid var(--line); padding:14px 24px; display:flex; flex-wrap:wrap; gap:10px 24px; align-items:center; }
h1 { font-size:16px; margin:0; letter-spacing:.02em; }
.stat { color:var(--dim); font-size:13px; } .stat b { color:var(--text); font-weight:600; }
#dot { width:8px; height:8px; border-radius:50%; background:var(--dim); display:inline-block; margin-right:6px; }
#dot.on { background:var(--green); box-shadow:0 0 8px var(--green); }
#file { color:var(--dim); font:12px ui-monospace, Menlo, monospace; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; max-width:46ch; }
input { background:var(--panel); color:var(--text); border:1px solid var(--line); border-radius:6px; padding:6px 10px; width:240px; margin-left:auto; }
main { max-width:1100px; margin:0 auto; padding:20px 24px 80px; }
.block { border:1px solid var(--line); border-radius:8px; background:var(--panel); margin:10px 0; }
.block.inactive { opacity:.72; }
.children { margin:0 14px 12px 22px; border-left:2px solid var(--line); padding-left:12px; }
.head { display:flex; gap:12px; align-items:baseline; padding:10px 14px; cursor:pointer; user-select:none; }
.head:hover { background:#1b1f33; }
.id { font:600 12px ui-monospace, Menlo, monospace; color:var(--accent); min-width:3.5em; }
.topic { flex:1; }
.meta { color:var(--dim); font-size:12px; white-space:nowrap; }
.badge { font-size:11px; padding:1px 7px; border-radius:10px; border:1px solid var(--line); color:var(--dim); }
.badge.active { color:var(--green); border-color:#2f6b45; }
.body { padding:0 14px 12px; }
.summary { white-space:pre-wrap; color:#cfd3e6; background:#11131f; border:1px solid var(--line); border-radius:6px; padding:10px 12px; font-size:13px; }
button { background:transparent; color:var(--pink); border:1px solid #5a2f52; border-radius:6px; padding:5px 12px; cursor:pointer; margin:10px 0 4px; font-size:13px; }
button:hover { background:#2a1530; }
.msg { border-top:1px solid var(--line); padding:8px 0; }
.role { font:600 11px ui-monospace, Menlo, monospace; text-transform:uppercase; letter-spacing:.06em; }
.role.user { color:var(--amber); } .role.assistant { color:var(--accent); } .role.toolResult { color:var(--green); }
.mid { color:var(--dim); font:11px ui-monospace, Menlo, monospace; margin-left:8px; }
pre { white-space:pre-wrap; word-break:break-word; margin:4px 0; font:12px/1.45 ui-monospace, Menlo, monospace; color:#d8dbea; }
pre.tool { color:var(--pink); } pre.thinking { color:var(--dim); font-style:italic; }
.more { color:var(--accent); cursor:pointer; font-size:12px; }
.empty { color:var(--dim); text-align:center; padding:60px 0; }
.tabs { display:flex; gap:4px; }
.tabs button { margin:0; color:var(--dim); border-color:var(--line); }
.tabs button.on { color:var(--accent); border-color:#2d5d6e; background:#12222b; }
#graphView { display:none; position:fixed; left:0; right:0; bottom:0; top:var(--top, 64px); }
body.graph #graphView { display:flex; } body.graph main { display:none; }
#canvasBox { flex:1; position:relative; overflow:hidden; }
#fg { position:absolute; inset:0; }
#legend { position:absolute; z-index:2; left:14px; bottom:12px; color:var(--dim); font-size:12px; background:rgba(13,15,26,.85); border:1px solid var(--line); border-radius:6px; padding:6px 10px; }
#legend i { display:inline-block; width:22px; height:0; vertical-align:middle; margin:0 6px 0 12px; border-top:2px solid; }
#legend i:first-child { margin-left:0; }
#hits { position:absolute; z-index:2; right:14px; top:10px; color:var(--dim); font-size:12px; }
#side { width:400px; max-width:45vw; border-left:1px solid var(--line); background:var(--panel); overflow:auto; padding:14px 16px; }
#side h2 { font-size:14px; margin:4px 0 8px; }
.link { display:block; color:var(--text); cursor:pointer; padding:3px 0; font-size:13px; }
.link:hover { color:var(--accent); }
.link .kind { color:var(--dim); font-size:12px; margin-right:6px; }
.recalls { margin:10px 0; } .recalls h3 { font-size:12px; margin:0 0 6px; color:var(--dim); text-transform:uppercase; letter-spacing:.06em; }
.recall { border-left:3px solid var(--line); padding:4px 0 4px 10px; margin:6px 0; font-size:13px; }
.recall.utile { border-color:var(--green); } .recall.nessun { border-color:var(--amber); } .recall.non { border-color:var(--dim); } .recall.vuoto, .recall.errore { border-color:#ff6b6b; }
.recall .v { font-size:11px; padding:1px 7px; border-radius:10px; border:1px solid var(--line); margin-left:6px; }
.recall.utile .v { color:var(--green); border-color:#2f6b45; } .recall.nessun .v { color:var(--amber); } .recall.vuoto .v, .recall.errore .v { color:#ff6b6b; }
.recall .why { color:#cfd3e6; margin-top:2px; } .recall .note { color:var(--dim); font-size:12px; }
#report { display:none; position:fixed; inset:0; z-index:5; background:rgba(5,6,12,.78); overflow:auto; padding:40px 16px; }
#report.on { display:block; }
#reportBox { max-width:820px; margin:0 auto; background:var(--panel); border:1px solid var(--line); border-radius:10px; padding:22px 26px; }
.score { font-size:56px; font-weight:700; line-height:1; } .score small { font-size:16px; color:var(--dim); font-weight:400; margin-left:8px; }
.bar { height:8px; background:#11131f; border-radius:4px; overflow:hidden; margin:4px 0 2px; } .bar i { display:block; height:100%; }
.part { margin:14px 0; } .part .t { display:flex; justify-content:space-between; font-size:13px; }
.actions { display:flex; gap:8px; margin-top:16px; flex-wrap:wrap; } .actions button { margin:0; }
.badge.rec { color:var(--pink); border-color:#5a2f52; }
</style>
</head>
<body>
<header>
  <h1><span id="dot"></span>Blocchi della memoria</h1>
  <span class="stat">attivi <b id="sActive">–</b> / <b id="sTotal">–</b></span>
  <span class="stat">compressi <b id="sTok">–</b> token</span>
  <span class="stat">messaggi vivi <b id="sLive">–</b> / <b id="sMsg">–</b></span>
  <span class="stat">richiami <b id="sRec">–</b> (utili <b id="sUse">–</b>)</span>
  <span class="stat">aggiornato <b id="sAt">–</b></span>
  <span id="file"></span>
  <span class="tabs"><button id="tabList" class="on">Lista</button><button id="tabGraph">Grafo</button><button id="tabRecalls">Richiami</button></span>
  <button id="btnReport" style="margin:0">Analisi</button>
  <input id="filter" placeholder="Cerca argomento o parola">
</header>
<div id="report"><div id="reportBox"></div></div>
<main id="list"><div class="empty">Caricamento…</div></main>
<div id="graphView">
  <div id="canvasBox">
    <div id="fg"></div>
    <div id="hits"></div>
    <div id="legend"><i style="border-color:#6a70a0"></i>assorbe<i style="border-color:#ff7ad9"></i>cita messaggi di<i style="border-color:#ffd27a;border-top-style:dashed"></i>stesso tema</div>
  </div>
  <div id="side"><div class="meta">Passa sopra un blocco per accendere i suoi vicini, cliccalo per leggerlo e seguire i collegamenti. Trascina blocchi e sfondo, rotella per lo zoom, doppio clic sullo sfondo per rivedere tutto. La ricerca accende i blocchi che contengono la parola.</div></div>
</div>
<script src="/force-graph.js?t=__TOKEN__"></script>
<script>
const T = new URLSearchParams(location.search).get("t");
const api = (p) => fetch(p + (p.includes("?") ? "&" : "?") + "t=" + T).then((r) => r.ok ? r.json() : Promise.reject(r.status));
const open = new Set(), loaded = new Map();
let state = null;
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
const fmt = (n) => n >= 1000 ? (n / 1000).toFixed(1) + "k" : String(n);
const LIMIT = 2000;

function partView(p) {
  const pre = el("pre", p.kind === "tool" ? "tool" : p.kind === "thinking" ? "thinking" : "");
  const text = (p.kind === "tool" ? "→ " : "") + p.text;
  pre.textContent = text.length > LIMIT ? text.slice(0, LIMIT) + "…" : text;
  if (text.length <= LIMIT) return pre;
  const wrap = el("div"); const more = el("span", "more", "mostra tutto (" + fmt(text.length) + " caratteri)");
  more.onclick = () => { pre.textContent = text; more.remove(); };
  wrap.append(pre, more); return wrap;
}
function messagesView(messages) {
  const box = el("div");
  if (!messages.length) box.append(el("div", "meta", "Nessun messaggio trovato nella sessione."));
  for (const m of messages) {
    const row = el("div", "msg"); const top = el("div");
    top.append(el("span", "role " + m.role, m.label), el("span", "mid", m.id));
    row.append(top); for (const p of m.parts) row.append(partView(p)); box.append(row);
  }
  return box;
}
async function decompress(id, slot, button) {
  button.disabled = true; button.textContent = "Decomprimo…";
  try { const r = await api("/api/block/" + id); loaded.set(id, r.messages); slot.replaceChildren(messagesView(r.messages)); button.textContent = "Richiudi i messaggi"; }
  catch { button.textContent = "Errore, riprova"; }
  button.disabled = false;
}
const VERDICT = { "utile": ["utile", "utile"], "nessun dato nuovo": ["nessun", "nessun dato nuovo"], "non letto": ["non", "non letto"], "vuoto": ["vuoto", "vuoto"], "errore": ["errore", "errore"] };
const when = (t) => t ? new Date(t).toLocaleString([], { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit" }) : "?";
const TOOL = { decompress: "decompress", search_context: "ricerca", codemode: "codemode" };
const span = (ms) => ms < 60000 ? Math.round(ms / 1000) + " s" : ms < 3600000 ? Math.round(ms / 60000) + " min" : (ms / 3600000).toFixed(1) + " h";
const statOf = (id) => (state?.stats || []).find((s) => s.blockId === id);
const signed = (n) => (n >= 0 ? "+" : "−") + fmt(Math.abs(n));
const recallsOf = (id) => (state?.recalls || []).filter((r) => r.blockId === id);
function recallRow(r, withTarget) {
  const row = el("div", "recall " + VERDICT[r.verdict][0]);
  const top = el("div"); top.append(el("span", "meta", when(r.at) + " · " + TOOL[r.tool] + (withTarget ? " " + r.target : "") + (r.tokens ? " · " + fmt(r.tokens) + " tok" : "") + (r.sinceFold !== undefined ? " · " + span(r.sinceFold) + " dopo la compressione" : "") + (r.nudged ? "" : " · iniziativa del modello") + (r.nudged ? " · dopo la spinta al recall" : "")), el("span", "v", VERDICT[r.verdict][1]));
  row.append(top, el("div", "why", "Perché: " + (r.why || "(non indicato)")));
  if (r.note) row.append(el("div", "note", r.note));
  return row;
}
function recallsView(list, withTarget) {
  const box = el("div", "recalls"), useful = list.filter((r) => r.verdict === "utile").length;
  box.append(el("h3", "", "Richiami: " + list.length + " · utili " + useful + " (stima)"));
  for (const r of list.slice().reverse()) box.append(recallRow(r, withTarget));
  return box;
}
function recallBadge(id) {
  const list = recallsOf(id); if (!list.length) return null;
  const useful = list.filter((r) => r.verdict === "utile").length;
  return el("span", "badge rec", "↩ " + list.length + " · utili " + useful + " · ult. " + when(list[list.length - 1].at));
}
function blockView(b, q) {
  const card = el("div", "block" + (b.active ? "" : " inactive"));
  const head = el("div", "head");
  head.append(el("span", "id", b.blockId), el("span", "topic", b.topic), el("span", "badge" + (b.active ? " active" : ""), b.active ? "attivo" : "assorbito"), el("span", "meta", fmt(b.tokens) + " tok · " + b.messages + " msg · T" + b.tier + (b.createdAt ? " · creato " + when(b.createdAt) : "")));
  const rb = recallBadge(b.blockId); if (rb) head.insertBefore(rb, head.children[3]);
  card.append(head);
  if (open.has(b.blockId)) {
    const body = el("div", "body");
    body.append(el("div", "summary", b.summary || "(senza riassunto)"));
    const st = statOf(b.blockId);
    if (st) body.append(el("div", "meta", "Bilancio: " + st.status + " · risparmio " + fmt(st.saved) + " tok · richiami costati " + fmt(st.cost) + " tok · netto " + signed(st.net) + (st.recalls ? " · " + st.useful + " utili su " + st.recalls + ", " + st.selfStarted + " per iniziativa del modello" : "") + (st.firstAfter !== undefined ? " · primo richiamo " + span(st.firstAfter) + " dopo la compressione" : "")));
    const mine = recallsOf(b.blockId); if (mine.length) body.append(recallsView(mine, false));
    const slot = el("div"); const button = el("button", "", "Decomprimi: mostra i messaggi originali");
    button.onclick = () => { if (loaded.has(b.blockId)) { loaded.delete(b.blockId); slot.replaceChildren(); button.textContent = "Decomprimi: mostra i messaggi originali"; } else decompress(b.blockId, slot, button); };
    if (loaded.has(b.blockId)) { slot.append(messagesView(loaded.get(b.blockId))); button.textContent = "Richiudi i messaggi"; }
    body.append(button, slot); card.append(body);
  }
  head.onclick = () => { open.has(b.blockId) ? open.delete(b.blockId) : open.add(b.blockId); render(); };
  const kids = b.children.filter((c) => matches(c, q));
  if (kids.length && open.has(b.blockId)) { const box = el("div", "children"); for (const c of kids) box.append(blockView(c, q)); card.append(box); }
  return card;
}
const matches = (b, q) => !q || (b.blockId + " " + b.topic + " " + b.summary).toLowerCase().includes(q) || b.children.some((c) => matches(c, q));
let recallMode = false;
function renderRecalls() {
  const list = document.getElementById("list"), q = document.getElementById("filter").value.trim().toLowerCase();
  list.replaceChildren();
  const all = (state?.recalls || []).filter((r) => !q || (r.target + " " + r.why + " " + r.note).toLowerCase().includes(q));
  if (!all.length) { list.append(el("div", "empty", "Nessun richiamo: il modello non ha ancora decompresso né cercato nei blocchi.")); return; }
  list.append(recallsView(all, true));
}
function render() {
  if (recallMode) return renderRecalls();
  if (graphMode) return renderGraph();
  const list = document.getElementById("list"); const q = document.getElementById("filter").value.trim().toLowerCase();
  if (!state) return;
  const y = scrollY; list.replaceChildren();
  const live = { blockId: "live", topic: "Contesto vivo: messaggi non compressi", summary: "I messaggi che il modello vede ancora per intero.", active: true, tokens: 0, messages: state.live, tier: "–", children: [] };
  const blocks = [...state.blocks].reverse();
  if (!blocks.length) list.append(el("div", "empty", state.file ? "Nessun blocco: la sessione non è ancora stata compressa." : "Nessuna sessione trovata."));
  for (const b of blocks) if (matches(b, q)) list.append(blockView(b, q));
  if (state.file) list.append(blockView(live, ""));
  scrollTo(0, y);
}
async function refresh() {
  try {
    state = await api("/api/state");
    for (const [k, v] of [["sActive", state.active], ["sTotal", state.total], ["sTok", fmt(state.compressedTokens)], ["sLive", state.live], ["sMsg", state.messages], ["sRec", state.recalls.length], ["sUse", state.recalls.filter((r) => r.verdict === "utile").length], ["sAt", new Date().toLocaleTimeString()]]) document.getElementById(k).textContent = v;
    document.getElementById("file").textContent = state.file || "";
    for (const id of [...loaded.keys()]) api("/api/block/" + id).then((r) => { loaded.set(id, r.messages); render(); }, () => loaded.delete(id));
    render(); refreshReport();
  } catch {}
}
document.getElementById("filter").oninput = render;

// ---- analysis: score of the context use, live while open, downloadable ----
let reportOpen = false, lastReport = null;
const color = (n) => n >= 70 ? "var(--green)" : n >= 50 ? "var(--amber)" : "#ff6b6b";
const download = (name, type, text) => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); };
function paintReport(r) {
  const box = document.getElementById("reportBox"); box.replaceChildren();
  if (!r) { box.append(el("div", "meta", "Nessuna sessione da analizzare.")); }
  else {
    lastReport = r;
    const top = el("div"); const sc = el("div", "score", String(r.score)); sc.style.color = color(r.score); sc.append(el("small", "", "/100 · " + r.grade + " · affidabilità " + r.reliability));
    top.append(el("h2", "", "Analisi dell'uso del contesto"), sc, el("div", "meta", "Aggiornata " + new Date(r.at).toLocaleTimeString() + " · si aggiorna da sola"));
    box.append(top);
    for (const x of r.sections) {
      const part = el("div", "part"), t = el("div", "t"); t.append(el("b", "", x.name + " (peso " + x.weight + ")"), el("span", "", x.score + "/100"));
      const bar = el("div", "bar"), fill = document.createElement("i"); fill.style.width = x.score + "%"; fill.style.background = color(x.score); bar.append(fill);
      if (x.sure === false) t.append(el("span", "meta", "campione piccolo: neutro"));
      part.append(t, bar, el("div", "meta", x.finding)); if (x.advice) part.append(el("div", "note", "→ " + x.advice)); box.append(part);
    }
    if (r.blocks.length) {
      box.append(el("h3", "", "Blocchi: risparmio, richiami e netto"));
      for (const b of r.blocks.slice().sort((a, c) => a.net - c.net)) box.append(el("div", "meta", b.blockId + " " + b.topic + " · " + b.status + " · risparmio " + fmt(b.saved) + " · costo " + fmt(b.cost) + " · netto " + signed(b.net) + " · " + b.recalls + " richiami (" + b.useful + " utili)"));
    }
    box.append(el("h3", "", "Come migliorare"));
    const ul = el("ul"); for (const a of r.advice.length ? r.advice : ["Niente da correggere."]) ul.append(el("li", "", a)); box.append(ul);
    box.append(el("h3", "", "Limiti di questa analisi"));
    const lim = el("ul"); for (const a of r.limits) lim.append(el("li", "meta", a)); box.append(lim);
  }
  const actions = el("div", "actions");
  const md = el("button", "", "Scarica Markdown"), js = el("button", "", "Scarica JSON"), close = el("button", "", "Chiudi");
  md.onclick = () => lastReport && download("analisi-contesto.md", "text/markdown", lastReport.markdown);
  js.onclick = () => lastReport && download("analisi-contesto.json", "application/json", JSON.stringify(lastReport, null, 2));
  close.onclick = () => { reportOpen = false; document.getElementById("report").classList.remove("on"); };
  actions.append(md, js, close); box.append(actions);
}
async function refreshReport() { if (!reportOpen) return; try { paintReport(await api("/api/report")); } catch {} }
document.getElementById("btnReport").onclick = () => { reportOpen = true; document.getElementById("report").classList.add("on"); refreshReport(); };

// ---- graph view: force-graph (vendored, MIT, Vasco Asturiano); it pauses redraw when nothing moves ----
let graphMode = false, selected = null, hovered = null, fg = null, graphKey = "", touched = false;
let look = { q: "", hits: new Set(), focus: null, near: new Set() };
const nodeById = new Map();
const flat = () => { const out = []; const walk = (b) => { out.push(b); b.children.forEach(walk); }; (state?.blocks || []).forEach(walk); return out; };
const radius = (b) => Math.min(12, 3 + Math.sqrt(b.tokens) / 25);
const KIND = { absorbs: "assorbe", cites: "cita messaggi di", theme: "stesso tema di" };
const COLOR = { absorbs: "#6a70a0", cites: "#ff7ad9", theme: "#ffd27a" };
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const lit = (id) => look.q ? look.hits.has(id) : !look.focus || id === look.focus || look.near.has(id);
const touches = (l) => look.focus && (l.from === look.focus || l.to === look.focus);
function drawNode(n, ctx, k) {
  const b = n.b, r = radius(b), on = lit(n.id), sel = n.id === selected, hit = look.hits.has(n.id);
  ctx.globalAlpha = on ? 1 : 0.15;
  ctx.beginPath(); ctx.arc(n.x, n.y, r, 0, 2 * Math.PI);
  ctx.fillStyle = b.active ? "#1d4f63" : "#2a2e48"; ctx.fill();
  ctx.lineWidth = (sel || hit ? 2.5 : 1.2) / Math.sqrt(k);
  ctx.strokeStyle = sel ? "#ffffff" : hit ? "#ff7ad9" : b.active ? "#7ee0ff" : "#5d6390"; ctx.stroke();
  // Labels: heaviest blocks always, the rest on zoom, hover, selection, search or as neighbours of the focus.
  if (on && (n.big || k >= 1.8 || sel || hit || n.id === hovered || (look.focus && look.near.has(n.id)))) {
    const fs = 11 / k, label = b.blockId + " · " + (b.topic.length > 30 ? b.topic.slice(0, 29) + "…" : b.topic);
    ctx.font = fs + "px ui-sans-serif, system-ui, sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "top";
    ctx.lineWidth = 3 / k; ctx.strokeStyle = "#0d0f1a"; ctx.strokeText(label, n.x, n.y + r + 2 / k);
    ctx.fillStyle = sel || hit || n.id === hovered ? "#e6e8f2" : "#8b90ad"; ctx.fillText(label, n.x, n.y + r + 2 / k);
  }
  ctx.globalAlpha = 1;
}
function ensureGraph() {
  if (fg || typeof ForceGraph === "undefined") return fg;
  // force-graph empties its container: give it its own, under the counter and legend.
  const box = document.getElementById("fg");
  fg = ForceGraph()(box)
    .backgroundColor("#0d0f1a")
    .nodeLabel((n) => esc(n.b.topic) + " (" + fmt(n.b.tokens) + " token)")
    .nodeCanvasObject(drawNode)
    .nodePointerAreaPaint((n, color, ctx) => { ctx.fillStyle = color; ctx.beginPath(); ctx.arc(n.x, n.y, radius(n.b) + 2, 0, 2 * Math.PI); ctx.fill(); })
    .linkColor((l) => COLOR[l.kind] + (lit(l.from) && lit(l.to) || touches(l) ? (l.kind === "theme" && !touches(l) ? "88" : "ff") : "1c"))
    .linkWidth((l) => touches(l) ? 2.4 : l.kind === "theme" ? 0.7 : 1.3)
    .linkLineDash((l) => l.kind === "theme" ? [3, 4] : null)
    .linkDirectionalArrowLength((l) => l.kind === "cites" ? 5 : 0)
    .linkDirectionalArrowRelPos(1)
    .linkLabel((l) => esc(l.from + " " + KIND[l.kind] + " " + l.to + (l.why.length ? ": " + l.why.join(", ") : "")))
    .onNodeHover((n) => { hovered = n ? n.id : null; box.style.cursor = n ? "pointer" : ""; paint(false); })
    .onNodeClick((n) => select(n.id, false))
    .onBackgroundClick(() => { selected = null; paint(true); })
    .warmupTicks(80) // first frame already close to the final layout
    .cooldownTicks(150)
    .onEngineStop(() => { if (!touched) fg.zoomToFit(400, 50); });
  fg.d3Force("charge").strength(-120);
  fg.d3Force("link").distance((l) => l.kind === "absorbs" ? 35 : l.kind === "cites" ? 60 : 80).strength((l) => l.kind === "theme" ? 0.12 : 0.5);
  // Once the user pans, zooms or drags, the view is theirs: no more automatic fitting.
  for (const ev of ["pointerdown", "wheel"]) box.addEventListener(ev, () => { touched = true; }, { passive: true });
  new ResizeObserver(() => fg.width(box.clientWidth).height(box.clientHeight)).observe(box);
  // Capture phase: stops d3-zoom's double-click zoom so the gesture means "show everything".
  box.addEventListener("dblclick", (e) => { if (!hovered) { e.stopPropagation(); fg.zoomToFit(400, 50); } }, true);
  return fg;
}
function renderGraph() {
  if (!state) return;
  document.documentElement.style.setProperty("--top", document.querySelector("header").offsetHeight + "px");
  if (!ensureGraph()) { document.getElementById("hits").textContent = "Libreria del grafo non caricata."; return; }
  const nodes = flat(), links = (state.links || []).filter((l) => l.from !== l.to);
  const bigTokens = nodes.map((n) => n.tokens).sort((a, b) => b - a)[Math.min(7, nodes.length - 1)] ?? 0;
  const ids = new Set(nodes.map((b) => b.blockId));
  for (const b of nodes) {
    let n = nodeById.get(b.blockId);
    if (!n) {
      // A new block starts next to a block it is linked to, so the layout moves little.
      const l = links.find((x) => (x.from === b.blockId && nodeById.has(x.to)) || (x.to === b.blockId && nodeById.has(x.from)));
      const p = l && nodeById.get(l.from === b.blockId ? l.to : l.from);
      n = { id: b.blockId }; if (p && p.x !== undefined) { n.x = p.x + Math.random() * 20 - 10; n.y = p.y + Math.random() * 20 - 10; }
      nodeById.set(b.blockId, n);
    }
    n.b = b; n.big = b.tokens >= bigTokens;
  }
  for (const id of [...nodeById.keys()]) if (!ids.has(id)) nodeById.delete(id);
  const key = [...ids].join(",") + "|" + links.map((l) => l.from + l.kind + l.to).join(",");
  if (key !== graphKey) {
    graphKey = key;
    const ok = links.filter((l) => ids.has(l.from) && ids.has(l.to));
    fg.graphData({ nodes: nodes.map((b) => nodeById.get(b.blockId)), links: ok.map((l) => ({ source: l.from, target: l.to, from: l.from, to: l.to, kind: l.kind, why: l.why })) });
    // warmupTicks already placed the nodes: fit right away instead of waiting for the engine to cool down.
    if (!touched) setTimeout(() => fg.zoomToFit(0, 50), 30);
  }
  paint(true);
}
/** Recompute highlight (search, hover, selection) and redraw; no layout work. */
function paint(side) {
  if (!state || !fg) return;
  const nodes = flat(), links = state.links || [];
  const q = document.getElementById("filter").value.trim().toLowerCase(), focus = hovered || selected;
  look = {
    q, focus,
    hits: new Set(q ? nodes.filter((b) => (b.blockId + " " + b.topic + " " + b.summary).toLowerCase().includes(q)).map((b) => b.blockId) : []),
    near: new Set(focus ? links.flatMap((l) => l.from === focus ? [l.to] : l.to === focus ? [l.from] : []) : []),
  };
  document.getElementById("hits").textContent = q ? look.hits.size + " blocchi contengono «" + q + "»" : nodes.length + " blocchi · " + links.length + " collegamenti";
  fg.nodeCanvasObject(drawNode); // setting a prop asks force-graph for one redraw
  if (side) renderSide(nodes, links);
}
const HELP = document.getElementById("side").innerHTML;
function renderSide(nodes, links) {
  const side = document.getElementById("side"), b = nodes.find((n) => n.blockId === selected);
  if (!b) { side.innerHTML = HELP; return; }
  side.replaceChildren();
  const head = el("h2"); head.append(el("span", "id", b.blockId + " "), document.createTextNode(b.topic)); side.append(head);
  side.append(el("div", "meta", (b.active ? "attivo" : "assorbito") + " · " + fmt(b.tokens) + " token · " + b.messages + " messaggi" + (b.createdAt ? " · creato " + when(b.createdAt) : "")));
  const mine = links.filter((l) => l.from === b.blockId || l.to === b.blockId);
  if (mine.length) {
    const box = el("div"); box.style.margin = "10px 0";
    for (const l of mine) {
      const out = l.from === b.blockId, other = out ? l.to : l.from, o = nodes.find((n) => n.blockId === other);
      const kind = out ? KIND[l.kind] : l.kind === "absorbs" ? "assorbito da" : l.kind === "cites" ? "citato da" : "stesso tema di";
      const row = el("span", "link"); row.append(el("span", "kind", kind), el("span", "id", other + " "), document.createTextNode(o ? o.topic : ""));
      if (l.why.length) row.append(el("span", "meta", " · " + l.why.join(", ")));
      row.onclick = () => select(other, true); box.append(row);
    }
    side.append(box);
  }
  side.append(el("div", "summary", b.summary || "(senza riassunto)"));
  const rc = recallsOf(b.blockId); if (rc.length) side.append(recallsView(rc, false));
  const slot = el("div"), button = el("button", "", loaded.has(b.blockId) ? "Richiudi i messaggi" : "Decomprimi: mostra i messaggi originali");
  if (loaded.has(b.blockId)) slot.append(messagesView(loaded.get(b.blockId)));
  button.onclick = () => { if (loaded.has(b.blockId)) { loaded.delete(b.blockId); paint(true); } else decompress(b.blockId, slot, button); };
  side.append(button, slot);
}
function select(id, center) {
  selected = id;
  const n = nodeById.get(id);
  if (center && fg && n && n.x !== undefined) fg.centerAt(n.x, n.y, 400);
  paint(true);
}
function setMode(graph, recalls) {
  recallMode = Boolean(recalls); graphMode = graph;
  document.getElementById("tabRecalls").classList.toggle("on", recallMode); document.body.classList.toggle("graph", graph);
  document.getElementById("tabGraph").classList.toggle("on", graph); document.getElementById("tabList").classList.toggle("on", !graph && !recallMode);
  render();
}
document.getElementById("tabList").onclick = () => setMode(false);
document.getElementById("tabGraph").onclick = () => setMode(true);
document.getElementById("tabRecalls").onclick = () => setMode(false, true);
function connect() {
  const es = new EventSource("/events?t=" + T); const dot = document.getElementById("dot");
  es.onopen = () => dot.classList.add("on");
  es.addEventListener("change", refresh);
  es.onerror = () => { dot.classList.remove("on"); es.close(); setTimeout(() => { connect(); refresh(); }, 2000); };
}
refresh(); connect();
</script>
</body>
</html>`;
