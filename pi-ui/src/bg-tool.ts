/**
 * Background registry shared by every extension that can move a running tool call to the background on send-now
 * (bash in pi-ui, subagent, team and parallel). Pi loads each extension with its own module cache, so the maps live
 * on globalThis: /now in pi-ui must see the calls started by pi-team or by the subagent wrapper.
 *
 * `detachable(def, label, notify)` wraps a tool definition whose work is not a shell command (sub-agents): on detach
 * the call returns at once, the work keeps going with its own abort signal, and its final result reaches the model as
 * a message when it ends.
 */

type ToolResult = { content: { type: string; text?: string }[]; details?: unknown; [key: string]: unknown };
type Execute = (id: string, params: never, signal: AbortSignal | undefined, onUpdate: ((r: unknown) => void) | undefined, ctx?: unknown) => Promise<ToolResult>;
type ToolDef = { name: string; execute: Execute; [key: string]: unknown };

/** A call moved to the background and still running (one row under the chat). */
export type BgTask = { command: string; startedAt: number; log: string };

type Registry = { running: Map<string, () => void>; tasks: Map<string, BgTask>; listeners: Map<string, () => void> };
const KEY = Symbol.for("pi-claude.background");
const g = globalThis as { [KEY]?: Registry };
export const registry: Registry = (g[KEY] ??= { running: new Map(), tasks: new Map(), listeners: new Map() });
export const changed = () => { for (const cb of registry.listeners.values()) cb(); };

/** Result text kept in the completion message: the same the tool call would have returned, capped. */
const RESULT_CHARS = 12_000;

export type ToolDone = { id: string; tool: string; label: string; ms: number; ok: boolean; text: string };

/** The message the model gets when a background sub-agent call ends. */
export function toolDoneMessage(done: ToolDone): string {
	const seconds = Math.round(done.ms / 1000);
	const head = `Background ${done.tool} «${done.label}» ${done.ok ? "finished" : "failed"} after ${seconds}s. Its files are free again.`;
	const text = done.text.length > RESULT_CHARS ? `${done.text.slice(0, RESULT_CHARS)}\n[…cut, ${done.text.length - RESULT_CHARS} more chars]` : done.text;
	return `${head}\n${text || "(no output)"}`;
}

/** One-line label for a sub-agent call: agent/role names and the first task line. */
export function callLabel(tool: string, params: Record<string, unknown>): string {
	const list = (params.tasks ?? params.chain) as { agent?: string; role?: string; title?: string; task?: string }[] | undefined;
	const first = (s: unknown) => String(s ?? "").replace(/\s+/g, " ").trim();
	if (tool === "subagent" && !list) return first(`${params.agent ?? ""}: ${params.task ?? ""}`).slice(0, 70);
	if (list?.length) return first(`${list.length}× ${[...new Set(list.map((t) => t.agent ?? t.role))].join(",")}: ${list[0].title ?? list[0].task ?? ""}`).slice(0, 70);
	return first(params.goal ?? params.title ?? tool).slice(0, 70);
}

const resultText = (r: ToolResult | undefined) => (r?.content ?? []).map((c) => (c.type === "text" ? c.text ?? "" : `[${c.type}]`)).join("\n").trim();

/** Wraps a sub-agent tool so /now can move a running call to the background. */
export function detachable<T extends ToolDef>(def: T, notify: (done: ToolDone) => void): T {
	return {
		...def,
		async execute(id: string, params: never, signal: AbortSignal | undefined, onUpdate: ((r: unknown) => void) | undefined, ctx?: unknown): Promise<ToolResult> {
			const inner = new AbortController();
			let detached = false;
			const onAbort = () => { if (!detached) inner.abort(); };
			if (signal?.aborted) inner.abort();
			else signal?.addEventListener("abort", onAbort, { once: true });
			const startedAt = Date.now();
			const label = callLabel(def.name, (params ?? {}) as Record<string, unknown>);
			const run = def.execute(id, params, inner.signal, (r) => { if (!detached) onUpdate?.(r); }, ctx);
			let moveOut!: (r: ToolResult) => void;
			const moved = new Promise<ToolResult>((res) => (moveOut = res));
			registry.running.set(id, () => {
				detached = true;
				signal?.removeEventListener("abort", onAbort);
				registry.tasks.set(id, { command: `${def.name} ${label}`, startedAt, log: "" });
				changed();
				const finish = (result: ToolResult | undefined, error?: unknown) => {
					registry.tasks.delete(id);
					changed();
					const ok = !error && !(result?.isError || (result?.details as { isError?: boolean } | undefined)?.isError);
					notify({ id, tool: def.name, label, ms: Date.now() - startedAt, ok, text: error ? String(error instanceof Error ? error.message : error) : resultText(result) });
				};
				run.then((r) => finish(r), (e) => finish(undefined, e));
				moveOut({
					content: [{ type: "text", text: `[The user moved this ${def.name} call to the background to talk to you: the sub-agents are still working. Their result arrives as a message when they end: do not poll or wait. Until then do not edit the files they work on.]` }],
					details: { background: true },
				});
			});
			try {
				return await Promise.race([run, moved]);
			} finally {
				registry.running.delete(id);
				if (!detached) signal?.removeEventListener("abort", onAbort);
			}
		},
	};
}

type Api = { registerTool: (def: never) => unknown; sendMessage: (message: never, options?: never) => unknown };

/**
 * The same extension API, except that `registerTool` wraps the named tools with `detachable` and reports their
 * background end to the model as a follow-up message (it starts a turn, like a finished background command).
 */
export function withBackground<P extends Api>(pi: P, names: readonly string[]): P {
	const notify = (done: ToolDone) => {
		try {
			(pi.sendMessage as (m: unknown, o: unknown) => void)({ customType: "bg-tool-done", content: toolDoneMessage(done), display: true, details: done }, { triggerTurn: true, deliverAs: "followUp" });
		} catch {
			// the extension instance was replaced (reload): nobody to tell
		}
	};
	const registerTool = (def: ToolDef) => (pi.registerTool as (d: ToolDef) => unknown)(names.includes(def.name) ? detachable(def, notify) : def);
	return new Proxy(pi, { get: (target, key) => (key === "registerTool" ? registerTool : Reflect.get(target, key)) });
}
