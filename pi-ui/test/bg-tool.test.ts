import assert from "node:assert/strict";
import { test } from "node:test";
import { backgroundTasks, detachAll, runningCount } from "../src/bg-bash.ts";
import { callLabel, detachable, registry, toolDoneMessage, withBackground, type ToolDone } from "../src/bg-tool.ts";

const slowTool = (ms: number, text = "risultato dei sub-agenti") => ({
	name: "subagent",
	description: "x",
	execute: async (_id: string, _p: never, signal: AbortSignal | undefined) => {
		await new Promise<void>((res, rej) => {
			const t = setTimeout(res, ms);
			signal?.addEventListener("abort", () => { clearTimeout(t); rej(new Error("aborted")); });
		});
		return { content: [{ type: "text", text }] };
	},
});

test("senza /now: stesso risultato del tool, niente in background", async () => {
	const tool = detachable(slowTool(20), () => assert.fail("no message"));
	const r = await tool.execute("s1", { agent: "a", task: "t" } as never, undefined);
	assert.equal(r.content[0].text, "risultato dei sub-agenti");
	assert.equal(runningCount(), 0);
});

test("/now: il tool ritorna subito, i sub-agenti continuano, il risultato arriva come messaggio", async () => {
	const done: ToolDone[] = [];
	let wake!: () => void;
	const ended = new Promise<void>((r) => (wake = r));
	const tool = detachable(slowTool(400), (d) => { done.push(d); wake(); });
	const outer = new AbortController();
	const t0 = Date.now();
	const p = tool.execute("s2", { agent: "scout", task: "trova il bug\nin cart.ts" } as never, outer.signal);
	await new Promise((r) => setTimeout(r, 50));
	assert.equal(detachAll(), 1, "detachAll in bg-bash sees sub-agent calls too");
	const r = await p;
	assert.ok(Date.now() - t0 < 300);
	assert.match(r.content[0].text!, /background/);
	assert.equal(backgroundTasks()[0].command, "subagent scout: trova il bug in cart.ts");
	outer.abort(); // Esc on the turn after the move must not stop the sub-agents
	await ended;
	assert.equal(done[0].ok, true);
	assert.equal(done[0].text, "risultato dei sub-agenti");
	assert.equal(backgroundTasks().length, 0);
	assert.match(toolDoneMessage(done[0]), /^Background subagent «scout: trova il bug in cart.ts» finished after 0s/);
});

test("Esc prima di /now ferma ancora i sub-agenti", async () => {
	const tool = detachable(slowTool(400), () => assert.fail("no message"));
	const outer = new AbortController();
	const p = tool.execute("s3", {} as never, outer.signal);
	outer.abort();
	await assert.rejects(p, /aborted/);
	assert.equal(runningCount(), 0);
});

test("etichette e messaggio lungo tagliato", () => {
	assert.equal(callLabel("subagent", { tasks: [{ agent: "a", task: "uno" }, { agent: "b", task: "due" }] }), "2× a,b: uno");
	assert.equal(callLabel("team", { goal: "rifai il carrello" }), "rifai il carrello");
	const msg = toolDoneMessage({ id: "x", tool: "team", label: "l", ms: 61_000, ok: false, text: "a".repeat(13_000) });
	assert.match(msg, /failed after 61s/);
	assert.match(msg, /1000 more chars/);
});

test("withBackground avvolge solo i tool indicati e manda il messaggio di fine", async () => {
	const registered: { name: string; execute: (...a: never[]) => Promise<unknown> }[] = [];
	const sent: unknown[] = [];
	const pi = { registerTool: (d: never) => { registered.push(d); }, sendMessage: (m: never) => { sent.push(m); }, other: () => 7 };
	const api = withBackground(pi, ["subagent"]);
	const plain = { name: "read", execute: async () => ({ content: [] }) };
	api.registerTool(plain as never);
	api.registerTool(slowTool(50) as never);
	assert.equal(registered[0], plain);
	assert.notEqual(registered[1].name === "subagent" && registered[1], false);
	assert.equal(api.other(), 7);
	const p = (registered[1].execute as (...a: unknown[]) => Promise<unknown>)("s4", {}, undefined, undefined);
	await new Promise((r) => setTimeout(r, 10));
	detachAll();
	await p;
	await new Promise((r) => setTimeout(r, 80));
	assert.equal((sent[0] as { customType: string }).customType, "bg-tool-done");
	assert.equal(registry.tasks.size, 0);
});
