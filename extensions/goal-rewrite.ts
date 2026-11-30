/**
 * goal-rewrite: before a free-text /goal starts, a stronger model (opus by default) with the whole conversation and the
 * project's CLAUDE.md rewrites it into a targeted goal: verifiable end state, proof, constraints, scope, when to stop.
 * The rewrite goes back into the editor as a /goal command for the user to read, edit and send; no tokens are added to
 * the session itself (separate `claude -p`, no tools). PI_GOAL_REWRITE_MODEL overrides the model.
 * The same rewrite works on demand on a normal prompt: alt+i (PI_REWRITE_KEY) rewrites the editor text in place.
 */
import type { ExtensionAPI, ExtensionContext } from "@earendil-works/pi-coding-agent";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { recentChat } from "./advisor.ts";
import { runClaude } from "./btw.ts";

export const REWRITE_SYSTEM = [
	"You rewrite the goal a user gives to an autonomous coding agent. The agent works in a loop and the goal closes only when it reports every expected outcome with evidence (command output, test, file) and the check command passes.",
	"A strong goal has: one verifiable end state (what will be true), the proof (a command or test whose output shows it), the constraints that matter (including: do not weaken, skip or edit the checks or tests), the scope (files, folders, parts of the system) and when to stop or ask the user (a decision only the user can take).",
	"Use the conversation and the project instructions to make the goal specific: the real file names, commands, decisions and open problems already discussed. Keep what the user asked: do not widen or narrow the task, do not add features. Never invent files or commands that do not appear in the context; if the proof command is unknown, describe the proof in words and write no check.",
	"Write the goal in the user's language, as one paragraph of at most 700 characters, without double quotes and without words starting with --.",
	"Reply with exactly two lines and nothing else:",
	"CHECK: <one shell command that exits 0 only when the goal is done, runnable from the project root, or: none>",
	"GOAL: <the rewritten goal>",
].join("\n");

export const PROMPT_SYSTEM = [
	"You rewrite the message a user is about to send to a coding agent, so the agent gets a targeted prompt.",
	"Use the conversation and the project instructions: name the real files, functions, commands, errors and decisions already discussed instead of vague references (it, that, the bug). Make explicit what the user wants as the result, how to verify it when that is clear from the context, and the constraints and scope the context implies.",
	"Keep the user's intent, tone and request exactly: do not widen or narrow the task, do not add features or steps the user did not ask for, do not answer the request yourself. Never invent files or commands that do not appear in the context. A short question stays a short question, only sharper.",
	"Write in the user's language, as plain text the user will send as is: no preamble, no quotes around it, no explanation, no headings. At most 1200 characters.",
].join("\n");

const MAX_CHAT = 120_000;
const MAX_INSTRUCTIONS = 20_000;

/** The request for the model: project instructions, the whole chat (newest kept when too long), the goal or message. */
export function rewritePrompt(chat: string, instructions: string, goal: string, kind: "goal" | "message" = "goal"): string {
	const trimmedChat = chat.length > MAX_CHAT ? `…${chat.slice(-MAX_CHAT)}` : chat;
	return [
		...(instructions ? ["<project_instructions>", instructions.slice(0, MAX_INSTRUCTIONS), "</project_instructions>", ""] : []),
		"<conversation>",
		trimmedChat || "(empty: the goal is the first message of the session)",
		"</conversation>",
		"",
		...(kind === "goal" ? [`<goal>${goal}</goal>`, "", "Rewrite the goal. Two lines: CHECK: … and GOAL: …"] : [`<message>${goal}</message>`, "", "Rewrite the message. Reply with the rewritten message only."]),
	].join("\n");
}

/** The model's answer as goal text and optional check command; undefined when it is not in the expected shape. */
export function parseRewrite(raw: string): { goal: string; check?: string } | undefined {
	// The goal may span lines; it ends at a CHECK: line placed after it, if any.
	const goal = raw.match(/^\s*GOAL:\s*([\s\S]*)/m)?.[1].split(/^\s*CHECK:/m)[0];
	if (!goal) return undefined;
	const check = raw.match(/^\s*CHECK:\s*(.+?)\s*$/m)?.[1];
	const text = goal.replace(/"/g, "'").replace(/(^|\s)--(?=\S)/g, "$1").replace(/\s+/g, " ").trim();
	if (!text) return undefined;
	return check && !/^(none|nessuno|-)$/i.test(check.replace(/[`.]/g, "").trim()) ? { goal: text, check: check.replace(/^`|`$/g, "") } : { goal: text };
}

/** Quotes a value for parseGoalArgs: single quotes unless the value has them, then double quotes. */
const quote = (value: string) => (value.includes("'") ? `"${value.replace(/"/g, "'")}"` : `'${value}'`);

/** The /goal command to put in the editor: the rewrite plus the flags the user had given. */
export function rewrittenCommand(rewrite: { goal: string; check?: string }, given: { checks: string[]; max?: number }): string {
	const checks = [...new Set([...given.checks, ...(rewrite.check ? [rewrite.check] : [])])];
	return ["/goal", ...checks.map((check) => `--check ${quote(check)}`), ...(given.max !== undefined ? [`--max ${given.max}`] : []), rewrite.goal].join(" ");
}

const model = () => process.env.PI_GOAL_REWRITE_MODEL ?? "opus";

/** One call to the model with the session's chat and the project's CLAUDE.md. */
function ask(text: string, kind: "goal" | "message", branch: unknown[], cwd: string, signal?: AbortSignal): Promise<string> {
	const file = join(cwd, "CLAUDE.md");
	const instructions = existsSync(file) ? readFileSync(file, "utf8") : "";
	const prompt = rewritePrompt(recentChat(branch, 100_000, 3000), instructions, text, kind);
	return runClaude(prompt, model(), cwd, signal, { system: kind === "goal" ? REWRITE_SYSTEM : PROMPT_SYSTEM, thinking: true });
}

/** The model's rewritten message: the plain answer, without a stray wrapper of quotes or a code fence. */
export function cleanMessage(raw: string): string {
	return raw.trim().replace(/^```[a-z]*\n([\s\S]*?)\n```$/, "$1").replace(/^"([\s\S]*)"$/, "$1").trim();
}

/** Rewrites a normal prompt into a targeted one. */
export async function rewriteMessage(text: string, branch: unknown[], cwd: string, signal?: AbortSignal): Promise<string> {
	const message = cleanMessage(await ask(text, "message", branch, cwd, signal));
	if (!message) throw new Error("risposta vuota");
	return message;
}

/** Asks the model for the goal rewrite with the session's chat and the project's CLAUDE.md. */
export async function rewriteGoal(goal: string, branch: unknown[], cwd: string, signal?: AbortSignal): Promise<{ goal: string; check?: string }> {
	const raw = await ask(goal, "goal", branch, cwd, signal);
	const parsed = parseRewrite(raw);
	if (!parsed) throw new Error(`risposta non valida: ${raw.slice(0, 120)}`);
	return parsed;
}

/**
 * What the key does with the editor text: a free-text /goal gets the goal rewrite and comes back with --now (it was
 * just reviewed), a normal message gets the prompt rewrite; other commands and empty text are left alone.
 */
export function rewriteTarget(text: string): { kind: "goal" | "message"; body: string } | { kind: "skip"; reason: string } {
	const trimmed = text.trim();
	if (!trimmed) return { kind: "skip", reason: "Scrivi prima il prompt nell'editor." };
	if (/^\/goal\s/.test(trimmed)) return { kind: "goal", body: trimmed.slice(5).trim() };
	if (trimmed.startsWith("/")) return { kind: "skip", reason: "I comandi non si riscrivono, tranne /goal." };
	return { kind: "message", body: trimmed };
}

export default function (pi: ExtensionAPI) {
	const key = (process.env.PI_REWRITE_KEY || "alt+i").toLowerCase();
	let busy = false;
	const run = async (ctx: ExtensionContext) => {
		if (busy || ctx.mode !== "tui") return;
		const original = ctx.ui.getEditorText();
		const target = rewriteTarget(original);
		if (target.kind === "skip") return ctx.ui.notify(target.reason, "warning");
		let replacement: string;
		busy = true;
		ctx.ui.setWidget("prompt-rewrite", [`◌ ${model()} riscrive ${target.kind === "goal" ? "il goal" : "il prompt"} con il contesto della sessione…`]);
		try {
			if (target.kind === "goal") {
				// Lazy import: goal.ts imports this module, so a static import back would be a cycle.
				const { parseGoalArgs } = await import("./goal.ts");
				const parsed = parseGoalArgs(target.body);
				if (parsed.action !== "start" || parsed.intentFile || parsed.metric) return ctx.ui.notify("Questo /goal non si riscrive: solo i goal a testo libero.", "warning");
				const rewrite = await rewriteGoal(parsed.text, ctx.sessionManager.getBranch(), ctx.cwd);
				replacement = rewrittenCommand(rewrite, { checks: parsed.checks, max: parsed.max }).replace(/^\/goal /, "/goal --now ");
			} else {
				replacement = await rewriteMessage(target.body, ctx.sessionManager.getBranch(), ctx.cwd);
			}
		} catch (error) {
			return ctx.ui.notify(`Riscrittura non riuscita (${error instanceof Error ? error.message : "errore"}).`, "error");
		} finally {
			busy = false;
			ctx.ui.setWidget("prompt-rewrite", undefined);
		}
		// The user may have kept typing while the model worked: never overwrite that.
		if (ctx.ui.getEditorText() !== original) return ctx.ui.notify("Prompt cambiato mentre lo riscrivevo: lasciato com'è.", "warning");
		ctx.ui.setEditorText(replacement);
		ctx.ui.notify("Prompt riscritto: rileggilo e invialo. Ctrl+- torna al testo di prima.", "info");
	};
	pi.registerShortcut(key as Parameters<typeof pi.registerShortcut>[0], { description: "Riscrive il prompt nell'editor con opus e il contesto della sessione", handler: run });
}
