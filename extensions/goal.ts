/**
 * Goal (/goal)
 *
 * Keeps Pi working on a goal across turns until it is done: when the model is about to stop without
 * calling `goal_done`, a reminder is appended and Pi continues. Checks decide success, not claims:
 * with check commands (--check, or the intent's Verifica block) `goal_done` passes only when they pass.
 *
 * Zero fixed cost: nothing at startup, no prompt text; the `goal_done` tool is registered on the first
 * /goal and is active only while a goal runs. Safety: pause after --max continuations (default 20),
 * after two continuations in a row without tool calls, on abort or error, and when the Claude
 * subscription is at ≥ 90% of the 5h window or in extra usage.
 */
import { spawn } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import type { ExtensionAPI, ExtensionCommandContext, ExtensionContext } from "@earendil-works/pi-coding-agent";
import { beginMetric, metricLines, settleRound, type MetricSpec, type MetricState } from "./goal-metric.ts";
import { rewriteGoal, rewrittenCommand } from "./goal-rewrite.ts";
import { activeIntent, INTENTS_DIR, parseIntent, pickIntent, setStatus, slugify, type Intent } from "./intent.ts";

export const REWRITE_CHOICES = ["Avvia con il goal consigliato", "Modificalo nell'editor", "Avvia il mio testo originale"] as const;
const wrapText = (text: string, width: number) => text.replace(/\s+/g, " ").trim().split(" ").reduce<string[]>((lines, word) => {
	const last = lines.at(-1);
	if (last !== undefined && last.length + word.length < width) lines[lines.length - 1] = `${last} ${word}`;
	else lines.push(word);
	return lines;
}, []);
/** The modal's text: the goal as the user wrote it, the one the stronger model recommends, and its check. */
export function rewriteDialogTitle(original: string, rewrite: { goal: string; check?: string }): string {
	return ["★ PROMPT CONSIGLIATO PER IL GOAL", "", "Il tuo testo:", ...wrapText(original, 70).map((l) => `  ${l}`), "", "Consigliato (riscritto con il contesto della sessione):", ...wrapText(rewrite.goal, 70).map((l) => `▸ ${l}`), ...(rewrite.check ? ["", `Controllo: ${rewrite.check}`] : [])].join("\n");
}

export const DEFAULT_MAX = 20;
const CHECK_TIMEOUT_MS = 3 * 60 * 1000;
/** Consecutive goal_done refusals after which the goal pauses and asks the user. */
export const MAX_REJECTIONS = 3;
const OUTPUT_TAIL = 4000;
// Written by pi-claude-code after every Claude Code answer (read locally: no import from pi-team, so this
// file also works when loaded through a symlink).
const USAGE_FILE = join(homedir(), ".pi/agent/claude-code-usage.json");

export type GoalArgs =
	| { action: "start"; text: string; checks: string[]; max: number | undefined; intentFile?: string; metric?: MetricSpec; now?: boolean }
	| { action: "status" }
	| { action: "todos" }
	| { action: "stop" }
	| { action: "resume" }
	| { action: "error"; message: string };

export interface GoalState {
	text: string;
	checks: string[];
	max: number;
	/** Continuations requested so far. */
	continuations: number;
	/** Consecutive continuations that ended without tool calls. */
	idleContinuations: number;
	/** Consecutive goal_done calls refused (missing outcomes or failing check). */
	rejections?: number;
	intentFile?: string;
	paused?: string;
	/** When the goal started (ms), for the elapsed time. */
	startedAt?: number;
	/** The last notable thing that happened, for the panel ("chiusura rifiutata: mancano 2"). */
	lastEvent?: string;
	/** --metric: each round is an experiment, kept (commit) or put aside (stash) by the number. */
	metric?: MetricState;
}

// ---- What the user sees: progress, state, chat lines ------------------------------------------------------------

/** The intent's expected outcomes as a checklist: "[x] …" done, "[ ] …" or a plain bullet still to do. */
export function outcomeMarks(outcomes: string[]): { text: string; done: boolean }[] {
	return outcomes.map((outcome) => {
		const match = /^\[( |x|X)\]\s*(.*)$/.exec(outcome);
		return match ? { text: match[2], done: match[1] !== " " } : { text: outcome, done: false };
	});
}

export interface GoalSnapshot {
	state: "attivo" | "in pausa";
	text: string;
	intentFile?: string;
	pausedReason?: string;
	outcomes: { text: string; done: boolean }[];
	done: number;
	total: number;
	round: number;
	max: number;
	minutes: number;
	lastEvent?: string;
	checks: string[];
	/** --metric: "baseline → best". */
	metric?: string;
}

export function goalSnapshot(goal: GoalState, outcomes: string[], now: number): GoalSnapshot {
	const marks = outcomeMarks(outcomes);
	return {
		state: goal.paused ? "in pausa" : "attivo",
		text: goal.text,
		intentFile: goal.intentFile,
		pausedReason: goal.paused,
		outcomes: marks,
		done: marks.filter((mark) => mark.done).length,
		total: marks.length,
		round: goal.continuations,
		max: goal.max,
		minutes: goal.startedAt === undefined ? 0 : Math.floor((now - goal.startedAt) / 60_000),
		lastEvent: goal.lastEvent,
		checks: goal.checks,
		...(goal.metric ? { metric: `${goal.metric.baseline} → ${goal.metric.best}` } : {}),
	};
}

/** The footer's goal status: state, outcomes done, round. */
export function statusText(snapshot: GoalSnapshot): string {
	const progress = (snapshot.total ? `${snapshot.done}/${snapshot.total} · ` : "") + (snapshot.metric ? `${snapshot.metric} · ` : "");
	return snapshot.state === "in pausa" ? `⏸ in pausa · ${progress}giro ${snapshot.round}/${snapshot.max}` : `▶ ${progress}giro ${snapshot.round}/${snapshot.max}`;
}

export type GoalEvent =
	| { kind: "start"; text: string; intentFile?: string; total: number }
	| { kind: "continue"; round: number; max: number; done: number; total: number; next?: string }
	| { kind: "rejected"; missing: string[] }
	| { kind: "check-failed"; check: string }
	| { kind: "paused"; reason: string }
	| { kind: "blocked"; reason: string }
	| { kind: "done"; total: number; minutes: number }
	| { kind: "stopped" }
	| { kind: "metric"; line: string };

/** One line in the chat for each moment of the goal (an entry: shown to the user, never sent to the model). */
export function eventLine(event: GoalEvent): string {
	switch (event.kind) {
		case "start":
			return `▶ Goal avviato: ${event.text}${event.intentFile ? ` · ${event.intentFile}` : ""}${event.total ? ` · ${event.total} risultati attesi` : ""}`;
		case "continue":
			return `↻ Goal · giro ${event.round}/${event.max}${event.total ? ` · fatti ${event.done}/${event.total}` : ""}${event.next ? ` · prossimo: ${event.next}` : ""}`;
		case "rejected":
			return `✗ Chiusura rifiutata · mancano: ${event.missing.join(", ")}`;
		case "check-failed":
			return `✗ Chiusura rifiutata · il controllo \`${event.check}\` fallisce`;
		case "paused":
			return `⏸ Goal in pausa: ${event.reason} · /goal resume per riprendere`;
		case "blocked":
			return `⏸ Goal in attesa di te: ${event.reason} · /goal resume quando hai deciso`;
		case "done":
			return `✓ Goal completato${event.total ? ` · ${event.total}/${event.total} risultati` : ""} · ${event.minutes} min`;
		case "stopped":
			return "■ Goal chiuso dall'utente";
		case "metric":
			return event.line;
	}
}

export interface TurnInfo {
	outcome: "completed" | "aborted" | "error";
	toolCalls: number;
	budgetStop?: string;
}

export type SettleDecision = { action: "continue" } | { action: "pause"; reason: string };

const USAGE = 'Uso: /goal [--now] [--check "cmd"] [--max N] [--metric "cmd" [--higher] [--target N]] <obiettivo> · /goal @intents/<file>.md · /goal · /goal stop · /goal resume';

export function parseGoalArgs(args: string): GoalArgs {
	const trimmed = args.trim();
	if (trimmed === "todos" || trimmed === "todo") return { action: "todos" };
	if (trimmed === "" || trimmed === "status") return { action: "status" };
	if (trimmed === "stop") return { action: "stop" };
	if (trimmed === "resume") return { action: "resume" };

	const tokens = [...trimmed.matchAll(/"([^"]*)"|'([^']*)'|(\S+)/g)].map((match) => ({ value: match[1] ?? match[2] ?? match[3], quoted: match[3] === undefined }));
	const checks: string[] = [];
	const words: string[] = [];
	let max: number | undefined;
	let intentFile: string | undefined;
	let metricCommand: string | undefined;
	let target: number | undefined;
	let higher = false;
	let now = false;
	for (let index = 0; index < tokens.length; index++) {
		const token = tokens[index];
		if (!token.quoted && token.value === "--higher") higher = true;
		else if (!token.quoted && token.value === "--now") now = true;
		else if (!token.quoted && ["--check", "--max", "--metric", "--target"].includes(token.value)) {
			const value = tokens[++index]?.value;
			if (value === undefined || value === "") return { action: "error", message: `${token.value} senza valore. ${USAGE}` };
			if (token.value === "--check") checks.push(value);
			else if (token.value === "--metric") metricCommand = value;
			else if (token.value === "--target") {
				if (!Number.isFinite(Number(value))) return { action: "error", message: `--target vuole un numero, non "${value}".` };
				target = Number(value);
			} else if (/^[1-9]\d*$/.test(value)) max = Number(value);
			else return { action: "error", message: `--max vuole un intero positivo, non "${value}".` };
		} else if (!token.quoted && token.value.startsWith("@") && token.value.length > 1 && intentFile === undefined) {
			intentFile = token.value.slice(1);
		} else words.push(token.value);
	}
	const text = words.join(" ");
	if (!text && !intentFile) return { action: "error", message: `Manca l'obiettivo. ${USAGE}` };
	if ((target !== undefined || higher) && !metricCommand) return { action: "error", message: `--target e --higher valgono solo con --metric. ${USAGE}` };
	if (metricCommand) {
		const metric: MetricSpec = { command: metricCommand, direction: higher ? "higher" : "lower", ...(target !== undefined ? { target } : {}) };
		return intentFile ? { action: "start", intentFile, text, checks, max, metric } : { action: "start", text, checks, max, metric };
	}
	const extra = now ? { now: true } : {};
	return intentFile ? { action: "start", intentFile, text, checks, max, ...extra } : { action: "start", text, checks, max, ...extra };
}

const INTENTION = /\b(voglio|vorrei|dovrebbe|bisogna|nuova (funzionalità|feature)|implementa(re)? (una|la|il|un) (funzionalità|feature|gestione|sistema|modulo))(?=[\s.,;:!?]|$)/i; // no trailing \b: it fails after accented letters
const ACTION = /\b(correggi|aggiungi|crea|implementa|rinomina|sposta|scrivi|rimuovi|aggiorna|migra|refactor|genera|prepara|converti|sistema|integra)\w*/i;

/** Large or vague goals get an intent file (persistence across sessions, explicit outcomes); small precise ones do not. */
/**
 * Whether /goal writes an intent first: its checklist of expected outcomes is what goal_done checks one by one, so any
 * goal with more than one deliverable needs it (measured: a goal asking for a module, a test and a README closed with
 * the one-proof minimum because it had no intent). Short single actions do without.
 */
export function shouldCreateIntent(text: string): boolean {
	if (text.trim().length >= 80) return true;
	if (INTENTION.test(text)) return true;
	const parts = text.split(/,|;|\s+e\s+|\b(?:e poi|poi|inoltre|infine|dopodiché)\b/i).filter((part) => ACTION.test(part) || /\b(test|readme|documenta)/i.test(part)).length;
	return parts >= 2;
}

export function decideAfterSettle(state: GoalState, turn: TurnInfo): SettleDecision {
	if (turn.outcome === "aborted") return { action: "pause", reason: "interrotto" };
	if (turn.outcome === "error") return { action: "pause", reason: "errore del modello o del provider" };
	if (turn.budgetStop) return { action: "pause", reason: turn.budgetStop };
	if (state.continuations >= state.max) return { action: "pause", reason: `raggiunte ${state.max} continuazioni (--max)` };
	if (turn.toolCalls === 0 && state.idleContinuations >= 1) return { action: "pause", reason: "due giri di fila senza usare tool: sembra bloccato" };
	return { action: "continue" };
}

const bullets = (title: string, items: string[]) => (items.length > 0 ? [`${title}:`, ...items.map((item) => `- ${item}`)] : []);

export function renderReminder(state: GoalState, intent?: Intent): string {
	return [
		`Goal non ancora chiuso (continuazione ${state.continuations + 1}/${state.max}): ${intent?.title || state.text}`,
		...(state.intentFile ? [`Riferimento: ${state.intentFile}`] : []),
		...bullets("Outcome atteso", intent?.outcomes ?? []),
		...bullets("Vincoli", intent?.constraints ?? []),
		...(state.metric ? [metricLines(state.metric)] : []),
		"Continua con il prossimo passo concreto. Quando ogni risultato atteso è fatto e provato chiama goal_done con outcomes (n, done, evidence)" +
			(state.checks.length > 0 ? " (eseguirà i controlli)." : ".") +
			" Se non puoi procedere senza l'utente, chiama goal_done con blocked: true e spiega cosa ti serve.",
	].join("\n");
}

export function renderStartMessage(state: GoalState, options: { intent?: Intent; createIntentAt?: string }): string {
	const { visible, instructions } = startMessages(state, options);
	return `${visible}\n\n${instructions}`;
}

/**
 * The goal as the user sees it in the chat, and the working instructions, which go to the model as a hidden message
 * of the same turn (shown in the chat, they looked like text the user had typed).
 */
export function startMessages(state: GoalState, options: { intent?: Intent; createIntentAt?: string }): { visible: string; instructions: string } {
	const { intent, createIntentAt } = options;
	const visible = [`Goal: ${intent?.title || state.text}`];
	if (state.text && intent) visible.push(`Indicazioni aggiuntive: ${state.text}`);
	const lines: string[] = [];
	if (intent && state.intentFile) {
		lines.push(`È descritto nell'intent ${state.intentFile} (leggilo: è il riferimento del lavoro; non cambiarne lo status, lo gestisce /goal).`);
		lines.push(...bullets("Outcome atteso", intent.outcomes), ...bullets("Vincoli", intent.constraints));
		if (intent.openQuestions.length > 0) {
			lines.push("", ...bullets("Prima di lavorare chiudi con l'utente queste domande aperte e aggiorna l'intent con le risposte", intent.openQuestions));
		}
	}
	if (createIntentAt) {
		if (lines.length) lines.push("");
		lines.push(
			`Prima di iniziare scrivi l'intent ${createIntentAt}, sintetizzato da questo obiettivo senza fare domande:`,
			`frontmatter con status: in-progress, created e source: user; sezioni ## Problema, ## Outcome atteso (checklist di punti verificabili: \`- [ ] …\`),`,
			"## Utenti e sistemi impattati, ## Vincoli, ## Domande aperte, ## Verifica (blocco bash con i comandi che dimostrano il risultato, se esistono).",
			"Gli Outcome atteso devono coprire tutto ciò che l'obiettivo chiede, anche le parti difficili o manuali (per esempio una verifica nel browser): goal_done li controllerà uno per uno e il goal non si chiude finché non sono fatti e provati.",
		);
	}
	if (lines.length) lines.push("");
	lines.push(
		"Lavora in autonomia, un passo dopo l'altro, finché l'obiettivo non è raggiunto per intero.",
		...(createIntentAt || state.intentFile ? ["Man mano che completi un risultato atteso, spuntalo nell'intent con la prova: `- [x] <risultato> — prova: <comando e risultato, test, file>` (l'utente segue l'avanzamento da lì)."] : []),
		"Chiama goal_done solo quando ogni risultato atteso è fatto e provato: riporta ciascuno in outcomes con la prova (comando e risultato, test, file, cosa hai visto). Test verdi su una parte non bastano per il tutto; una parte non fatta non è un \"limite\" da scrivere nel riepilogo, è lavoro ancora da fare.",
	);
	if (state.metric) lines.push(metricLines(state.metric));
	if (state.checks.length > 0) lines.push(`goal_done esegue questi controlli e passa solo se riescono: ${state.checks.map((check) => `\`${check}\``).join(", ")}.`);
	lines.push("Se ti serve una decisione dell'utente, chiama goal_done con blocked: true.");
	return { visible: visible.join("\n"), instructions: lines.join("\n") };
}

function readBudgetStop(): string | undefined {
	try {
		const usage = JSON.parse(readFileSync(USAGE_FILE, "utf8")) as { fiveHourUtilization?: number; isUsingOverage?: boolean };
		if (usage.isUsingOverage) return "l'abbonamento è in extra usage";
		if (usage.fiveHourUtilization !== undefined && usage.fiveHourUtilization >= 0.9) return `finestra 5h al ${Math.round(usage.fiveHourUtilization * 100)}%`;
	} catch {
		// No usage record yet (or not on claude-code): no budget stop.
	}
	return undefined;
}

export function runCheck(command: string, cwd: string, signal?: AbortSignal, timeoutMs = CHECK_TIMEOUT_MS): Promise<{ ok: boolean; output: string }> {
	return new Promise((resolve) => {
		// Own process group: killing only bash would leave grandchildren holding the pipes, so "close" never fires.
		const child = spawn("bash", ["-c", command], { cwd, detached: true, stdio: ["ignore", "pipe", "pipe"] });
		let output = "";
		let settled = false;
		const killGroup = () => {
			try {
				if (child.pid) process.kill(-child.pid, "SIGKILL");
			} catch {
				child.kill("SIGKILL");
			}
		};
		const finish = (result: { ok: boolean; output: string }) => {
			if (settled) return;
			settled = true;
			clearTimeout(timer);
			signal?.removeEventListener("abort", onAbort);
			resolve(result);
		};
		const onAbort = () => {
			killGroup();
			finish({ ok: false, output: `${output}\ncontrollo interrotto` });
		};
		const timer = setTimeout(() => {
			killGroup();
			finish({ ok: false, output: `${output}\ncontrollo scaduto dopo ${Math.round(timeoutMs / 1000)}s (non termina da solo?)` });
		}, timeoutMs);
		if (signal?.aborted) return onAbort();
		signal?.addEventListener("abort", onAbort, { once: true });
		const collect = (chunk: Buffer) => {
			output = (output + chunk.toString()).slice(-OUTPUT_TAIL);
		};
		child.stdout.on("data", collect);
		child.stderr.on("data", collect);
		child.on("error", (error) => finish({ ok: false, output: `${output}\n${error.message}` }));
		// "exit", not only "close": a leftover background child may keep the pipes open.
		child.on("exit", (code) => setTimeout(() => finish({ ok: code === 0, output }), 50));
		child.on("close", (code) => finish({ ok: code === 0, output }));
	});
}

export interface OutcomeReport {
	/** Number of the expected outcome (1-based, as listed in the intent). */
	n: number;
	done: boolean;
	/** What proves it: a command and its result, a test, a file, what was seen in the browser. */
	evidence: string;
}

const MIN_EVIDENCE = 12;

/**
 * Whether goal_done may close the goal. Measured: the model closed a goal with green tests while parts of it (a manual
 * check in Chrome, a real PDF) were not done, listing them as "limits" in its summary. Every expected outcome must be
 * reported done with evidence; without an intent, at least one proven point. Otherwise the reason says what is missing.
 */
export function completionVerdict(outcomes: string[], reported: OutcomeReport[]): { ok: true } | { ok: false; reason: string; missing: string[] } {
	const proven = (report: OutcomeReport | undefined) => Boolean(report?.done && (report.evidence ?? "").trim().length >= MIN_EVIDENCE);
	if (outcomes.length === 0) {
		return reported.some(proven) ? { ok: true } : { ok: false, missing: ["la prova di almeno un punto"], reason: "Elenca in outcomes almeno un punto dell'obiettivo fatto, con la prova (comando e risultato, test, file)." };
	}
	const byNumber = new Map(reported.map((report) => [report.n, report]));
	const notDone = outcomes.map((text, index) => ({ text, n: index + 1, report: byNumber.get(index + 1) })).filter(({ report }) => !report?.done);
	const unproven = outcomes.map((text, index) => ({ text, n: index + 1, report: byNumber.get(index + 1) })).filter(({ report }) => report?.done && !proven(report));
	if (!notDone.length && !unproven.length) return { ok: true };
	const list = (items: { n: number; text: string }[]) => items.map(({ n, text }) => `${n}. ${text}`).join("\n");
	return {
		ok: false,
		missing: [...notDone, ...unproven].sort((a, b) => a.n - b.n).map(({ n, text }) => `${n}. ${outcomeMarks([text])[0].text}`),
		reason: [
			...(notDone.length ? [`Non è finito: questi risultati attesi non sono fatti o non li hai riportati:\n${list(notDone)}`] : []),
			...(unproven.length ? [`Manca la prova (comando e risultato, test, file, cosa hai visto) per:\n${list(unproven)}`] : []),
			"Il goal resta aperto: continua a lavorarci. Se non puoi farli senza una decisione o un accesso dell'utente, chiama goal_done con blocked: true e spiega cosa ti serve.",
		].join("\n\n"),
	};
}

function readIntent(cwd: string, file: string | undefined): Intent | undefined {
	if (!file) return undefined;
	const path = join(cwd, file);
	return existsSync(path) ? parseIntent(readFileSync(path, "utf8")) : undefined;
}

function markIntent(cwd: string, file: string | undefined, status: "in-progress" | "done"): void {
	if (!file) return;
	const path = join(cwd, file);
	if (existsSync(path)) writeFileSync(path, setStatus(readFileSync(path, "utf8"), status));
}

export default function (pi: ExtensionAPI) {
	let goal: GoalState | undefined;
	let toolCalls = 0;
	let toolRegistered = false;

	const setTool = (on: boolean) => {
		try {
			const others = pi.getActiveTools().filter((name) => name !== "goal_done");
			pi.setActiveTools(on ? [...others, "goal_done"] : others);
		} catch (error) {
			// stale pi after a session replacement or reload: nothing to update
			if (!/stale/i.test(String((error as Error)?.message))) throw error;
		}
	};
	/** Footer status and the state pi-ui shows in its panel (pi.events "goal:state"; undefined = no goal). */
	let savedState = "";
	/** After a session replacement or reload a captured ctx/pi is stale and throws: the late call is dropped, never fatal. */
	const safely = (action: () => void) => {
		try {
			action();
		} catch (error) {
			if (!/stale/i.test(String((error as Error)?.message))) throw error;
		}
	};
	const footer = (ctx: ExtensionContext) => safely(() => {
		// The goal lives in the session too: a resume, a reload or a restart finds it again (PI_GOAL_PERSIST=0 turns it off).
		if (process.env.PI_GOAL_PERSIST !== "0") {
			const serialized = JSON.stringify(goal ?? null);
			if (serialized !== savedState) {
				savedState = serialized;
				pi.appendEntry("goal-state", { goal: goal ?? null });
			}
		}
		const snapshot = goal ? goalSnapshot(goal, readIntent(ctx.cwd, goal.intentFile)?.outcomes ?? [], Date.now()) : undefined;
		pi.events.emit("goal:state", snapshot);
		if (!ctx.hasUI) return;
		ctx.ui.setStatus("goal", snapshot ? `goal ${statusText(snapshot)}` : undefined);
	});
	/** A line in the chat for a moment of the goal: an entry, shown but never sent to the model. */
	const event = (ctx: ExtensionContext, goalEvent: GoalEvent) => safely(() => {
		const line = eventLine(goalEvent);
		pi.appendEntry("goal-event", { line, kind: goalEvent.kind });
		if (goal) goal.lastEvent = line.replace(/^\S+\s+/, "");
		footer(ctx);
		if (!ctx.hasUI) console.error(line);
	});
	const tell = (ctx: ExtensionContext, text: string, level: "info" | "warning" = "info") => safely(() => {
		if (ctx.hasUI) ctx.ui.notify(text, level);
		else console.error(text);
	});
	const pause = (ctx: ExtensionContext, reason: string) => {
		if (!goal) return;
		goal.paused = reason;
		event(ctx, { kind: "paused", reason });
	};
	/** A refused goal_done: after MAX_REJECTIONS in a row the goal pauses instead of looping. */
	const refused = (ctx: ExtensionContext, reason: string) => {
		if (!goal) return reason;
		goal.rejections = (goal.rejections ?? 0) + 1;
		if (goal.rejections < MAX_REJECTIONS) return reason;
		pause(ctx, "serve una tua decisione: chiusura rifiutata più volte");
		return `${reason}\n\nGoal in pausa dopo ${MAX_REJECTIONS} rifiuti. Spiega all'utente cosa manca o non passa e fermati: riprenderà con /goal resume.`;
	};
	const finish = (ctx: ExtensionContext) => {
		goal = undefined;
		// goal_done stays active: turning it off changes the tool list mid-session and rewrites the whole prompt cache
		// (measured: ~5% of session cost). Without a goal it just answers "Nessun goal attivo".
		footer(ctx);
	};

	pi.on("session_start", (_event, ctx) => {
		if (process.env.PI_GOAL_PERSIST === "0") return;
		let found: GoalState | null = null;
		for (const entry of ctx.sessionManager.getBranch() as { type: string; customType?: string; data?: { goal?: GoalState | null } }[]) {
			if (entry.type === "custom" && entry.customType === "goal-state") found = entry.data?.goal ?? null;
		}
		savedState = JSON.stringify(found);
		if (!found) {
			goal = undefined;
			return;
		}
		registerTool();
		goal = found;
		toolCalls = 0;
		if (!goal.paused) goal.paused = "sessione ripresa: /goal resume per continuare";
		setTool(true);
		footer(ctx);
	});

	const registerTool = () => {
		if (toolRegistered) return;
		toolRegistered = true;
		pi.registerTool({
			name: "goal_done",
			label: "Goal done",
			description:
				"Call only when every expected outcome of the goal is done and proven. Report each one in outcomes (n as numbered in the intent, done, evidence: command and result, test, file, what you saw). " +
				"The goal closes only if all are done with evidence and the check commands pass; otherwise it stays open and you keep working. " +
				"Something you cannot do without the user: blocked: true, and explain what you need. Never close with parts left as 'limits'.",
			parameters: {
				type: "object",
				properties: {
					summary: { type: "string" },
					outcomes: {
						type: "array",
						items: { type: "object", properties: { n: { type: "number" }, done: { type: "boolean" }, evidence: { type: "string" } }, required: ["n", "done", "evidence"] },
					},
					blocked: { type: "boolean" },
				},
				required: ["summary"],
			} as never,

			async execute(_toolCallId, params, signal, _onUpdate, ctx) {
				const { summary, blocked, outcomes: reported = [] } = params as { summary: string; blocked?: boolean; outcomes?: OutcomeReport[] };
				const text = (content: string) => ({ content: [{ type: "text" as const, text: content }], details: undefined });
				if (!goal) return text("Nessun goal attivo.");
				if (goal.metric) {
					const last = await settleRound(ctx.cwd, goal.metric, goal.continuations + 1);
					if (!last.line.startsWith("◦")) event(ctx, { kind: "metric", line: last.line });
				}
				if (blocked) {
					goal.paused = "serve una tua decisione";
					event(ctx, { kind: "blocked", reason: summary.split("\n")[0].slice(0, 160) });
					return text("Goal in pausa. Spiega all'utente cosa ti serve e fermati: riprenderà con /goal resume.");
				}
				// The intent as it is now (the model may have written it at the start): its outcomes and its Verifica commands.
				const intent = readIntent(ctx.cwd, goal.intentFile);
				const verdict = completionVerdict(intent?.outcomes ?? [], Array.isArray(reported) ? reported : []);
				if (!verdict.ok) {
					event(ctx, { kind: "rejected", missing: verdict.missing });
					return text(refused(ctx, verdict.reason));
				}
				for (const check of [...new Set([...goal.checks, ...(intent?.checks ?? [])])]) {
					const result = await runCheck(check, ctx.cwd, signal);
					if (!result.ok) event(ctx, { kind: "check-failed", check });
					if (!result.ok) return text(refused(ctx, `Il controllo \`${check}\` fallisce, il goal resta aperto. Correggi e richiama goal_done.\n\n${result.output.trim()}`));
				}
				markIntent(ctx.cwd, goal.intentFile, "done");
				const closed = goal;
				event(ctx, { kind: "done", total: intent?.outcomes.length ?? 0, minutes: closed.startedAt === undefined ? 0 : Math.floor((Date.now() - closed.startedAt) / 60_000) });
				finish(ctx);
				return text(`Goal completato${closed.checks.length > 0 ? ": tutti i controlli passano" : ""}. Riassumi all'utente in breve e fermati.`);
			},
		});
	};

	// The goal's moments in the chat: one coloured line each (entries, not sent to the model).
	const COLORS: Record<string, "accent" | "success" | "warning" | "error" | "muted"> = { start: "accent", continue: "muted", rejected: "error", "check-failed": "error", paused: "warning", blocked: "warning", done: "success", stopped: "muted" };
	const oneLine = (text: string, color: (text: string) => string) => ({
		render: (width: number) => ["", ` ${color(text.length > width - 2 ? `${text.slice(0, width - 3)}…` : text)}`],
		invalidate() {},
	});
	pi.registerEntryRenderer<{ line: string; kind: string }>("goal-event", (entry, _options, theme) => oneLine(entry.data?.line ?? "", (text) => theme.fg(COLORS[entry.data?.kind ?? ""] ?? "muted", text)));
	// The reminder the model gets at each round: long for the model, one line for the user (the event above says the rest).
	pi.registerMessageRenderer("goal-reminder", (_message, _options, theme) => oneLine("↳ promemoria del goal inviato al modello", (text) => theme.fg("dim", text)));

	// The goal's working instructions ride along with its first turn, hidden from the chat.
	let pendingInstructions: string | undefined;
	pi.on("before_agent_start", () => {
		if (!pendingInstructions) return undefined;
		const content = pendingInstructions;
		pendingInstructions = undefined;
		return { message: { customType: "goal-instructions", content, display: false } };
	});

	// Without a UI (print/json mode) Pi exits when the command returns: wait for the goal's run to finish.
	const send = async (ctx: ExtensionCommandContext, text: string) => {
		pi.sendUserMessage(text);
		if (ctx.hasUI) return;
		await new Promise((resolve) => setTimeout(resolve, 0));
		await ctx.waitForIdle();
	};

	const start = async (ctx: ExtensionCommandContext, state: GoalState, intent: Intent | undefined, createIntentAt?: string) => {
		registerTool();
		goal = state;
		toolCalls = 0;
		setTool(true);
		markIntent(ctx.cwd, state.intentFile, "in-progress");
		footer(ctx);
		state.startedAt = Date.now();
		event(ctx, { kind: "start", text: intent?.title || state.text, intentFile: state.intentFile, total: intent?.outcomes.length ?? 0 });
		const { visible, instructions } = startMessages(state, { intent, createIntentAt });
		pendingInstructions = instructions;
		await send(ctx, visible);
	};

	pi.on("tool_execution_start", () => {
		if (goal) toolCalls++;
	});

	// settle.context.canContinue describes the context before our entries (it ends with the assistant reply, so it is
	// false): the reminder entry is what makes the continuation valid, so it is not a reason to stop.
	pi.on("agent_before_settle", async (settle, ctx) => {
		if (!goal || goal.paused) return;
		if (goal.metric && settle.outcome === "completed") {
			const round = await settleRound(ctx.cwd, goal.metric, goal.continuations + 1);
			event(ctx, { kind: "metric", line: round.line });
			if (round.targetReached) {
				event(ctx, { kind: "done", total: 0, minutes: goal.startedAt === undefined ? 0 : Math.floor((Date.now() - goal.startedAt) / 60_000) });
				finish(ctx);
				return;
			}
		}
		const decision = decideAfterSettle(goal, { outcome: settle.outcome, toolCalls, budgetStop: readBudgetStop() });
		const calls = toolCalls;
		toolCalls = 0;
		if (decision.action === "pause") return void pause(ctx, decision.reason);
		goal.idleContinuations = calls === 0 ? goal.idleContinuations + 1 : 0;
		const intentNow = readIntent(ctx.cwd, goal.intentFile);
		const reminder = renderReminder(goal, intentNow);
		goal.continuations++;
		const marks = outcomeMarks(intentNow?.outcomes ?? []);
		event(ctx, { kind: "continue", round: goal.continuations, max: goal.max, done: marks.filter((mark) => mark.done).length, total: marks.length, next: marks.find((mark) => !mark.done)?.text });
		return { entries: [{ type: "custom_message", customType: "goal-reminder", content: reminder, display: true }], continue: true };
	});

	// After a rewrite lands in the editor, the next /goal starts as sent (edited or not); any other input forgets it.
	let rewritePending = false;
	pi.on("input", () => {
		rewritePending = false;
		return { action: "continue" as const };
	});

	pi.registerCommand("goal", {
		description: "Lavora in autonomia fino a un obiettivo: /goal [--check \"cmd\"] [--max N] [--metric \"cmd\" --higher --target N] <obiettivo> · /goal @intents/x.md · stop · resume",
		handler: async (args, ctx) => {
			const parsed = parseGoalArgs(args);
			if (parsed.action === "error") return tell(ctx, parsed.message, "warning");
			if (parsed.action === "todos") {
				let last: { subject?: string; status?: string }[] | undefined;
				for (const entry of ctx.sessionManager.getBranch() as { message?: { role?: string; toolName?: string; details?: { tasks?: { subject?: string; status?: string }[] } } }[]) {
					const message = entry.message;
					if (message?.role === "toolResult" && message.toolName === "todo" && Array.isArray(message.details?.tasks)) last = message.details.tasks;
				}
				const mark = (status?: string) => (status === "completed" ? "✓" : status === "in_progress" ? "◐" : "○");
				const live = (last ?? []).filter((task) => task.status !== "deleted");
				return tell(ctx, live.length ? `Todo (${live.filter((task) => task.status === "completed").length}/${live.length}):\n${live.map((task) => `${mark(task.status)} ${task.subject}`).join("\n")}` : "Nessun todo in questa sessione.");
			}
			if (parsed.action === "status") {
				// No goal: pick an open intent (prefills /goal @intents/...), or explain the usage.
				if (!goal) return ctx.mode === "tui" && (await pickIntent(ctx)) ? undefined : tell(ctx, `Nessun goal attivo. ${USAGE}`);
				const snapshot = goalSnapshot(goal, readIntent(ctx.cwd, goal.intentFile)?.outcomes ?? [], Date.now());
				const list = snapshot.outcomes.map((outcome, index) => `${outcome.done ? "✓" : "○"} ${index + 1}. ${outcome.text}`).join("\n");
				return tell(ctx, [`Goal ${statusText(snapshot)} · ${snapshot.minutes} min: ${goal.text || goal.intentFile}`, ...(goal.intentFile ? [`Intent: ${goal.intentFile}`] : []), ...(list ? [list] : []), ...(goal.paused ? [`In pausa: ${goal.paused}`] : []), ...(goal.lastEvent ? [`Ultimo evento: ${goal.lastEvent}`] : []), ...(goal.checks.length ? [`Controlli: ${goal.checks.join(", ")}`] : [])].join("\n"));
			}
			if (parsed.action === "stop") {
				if (!goal) return tell(ctx, "Nessun goal attivo.");
				event(ctx, { kind: "stopped" });
				finish(ctx);
				return;
			}
			if (!ctx.isIdle()) return tell(ctx, "Pi è occupato: aspetta la fine del turno.", "warning");
			if (parsed.action === "resume") {
				if (goal) {
					goal.paused = undefined;
					goal.continuations = 0;
					goal.idleContinuations = 0;
					goal.rejections = 0;
					toolCalls = 0;
					event(ctx, { kind: "continue", round: 0, max: goal.max, done: 0, total: 0, next: "ripreso dall'utente" });
					pendingInstructions = renderReminder(goal, readIntent(ctx.cwd, goal.intentFile));
					return send(ctx, `Riprendi il goal: ${goal.text || goal.intentFile}`);
				}
				const active = activeIntent(ctx.cwd);
				if (!active) return tell(ctx, "Niente da riprendere: nessun goal in pausa né intent in-progress.", "warning");
				return start(ctx, { text: "", checks: active.intent.checks, max: DEFAULT_MAX, continuations: 0, idleContinuations: 0, intentFile: active.file }, active.intent);
			}

			if (goal && !goal.paused) return tell(ctx, "C'è già un goal attivo: /goal stop per chiuderlo.", "warning");
			const max = parsed.max ?? DEFAULT_MAX;
			let metric: MetricState | undefined;
			if (parsed.metric) {
				const begun = await beginMetric(ctx.cwd, parsed.metric, parsed.text || parsed.intentFile || "goal");
				if (!begun.ok) return tell(ctx, begun.reason, "warning");
				metric = begun.state;
				tell(ctx, `Metrica di partenza: ${metric.baseline} · branch ${metric.branch}`);
			}
			if (parsed.intentFile) {
				const intent = readIntent(ctx.cwd, parsed.intentFile);
				if (!intent) return tell(ctx, `Intent non trovato: ${parsed.intentFile}`, "warning");
				const checks = parsed.checks.length > 0 ? parsed.checks : intent.checks;
				return start(ctx, { text: parsed.text, checks, max, continuations: 0, idleContinuations: 0, intentFile: parsed.intentFile, metric }, intent);
			}
			// A free-text goal in the TUI or the RPC chat is rewritten first by a stronger model with the whole conversation
			// (goal-rewrite.ts) and the suggestion is shown in a modal: start with it, edit it in the editor, or keep the original.
			let goalText = parsed.text;
			let goalChecks = parsed.checks;
			const reviewed = rewritePending;
			rewritePending = false;
			if (!metric && !parsed.now && !reviewed && ctx.hasUI && (ctx.mode === "tui" || ctx.mode === "rpc") && process.env.PI_GOAL_REWRITE !== "0") {
				ctx.ui.setWidget("goal-rewrite", [`◌ ${process.env.PI_GOAL_REWRITE_MODEL ?? "opus"} riscrive il goal con il contesto della sessione…`]);
				try {
					const rewrite = await rewriteGoal(parsed.text, ctx.sessionManager.getBranch(), ctx.cwd);
					ctx.ui.setWidget("goal-rewrite", undefined);
					const choice = await ctx.ui.select(rewriteDialogTitle(parsed.text, rewrite), [...REWRITE_CHOICES]);
					if (choice === REWRITE_CHOICES[0]) {
						goalText = rewrite.goal;
						goalChecks = [...new Set([...parsed.checks, ...(rewrite.check ? [rewrite.check] : [])])];
					} else if (choice === REWRITE_CHOICES[1]) {
						rewritePending = true;
						ctx.ui.setEditorText(rewrittenCommand(rewrite, { checks: parsed.checks, max: parsed.max }));
						return tell(ctx, "Goal riscritto nell'editor: rileggilo, modificalo se serve e invialo. /goal --now <testo> parte senza revisione.");
					} else if (choice !== REWRITE_CHOICES[2]) return tell(ctx, "Goal annullato.");
				} catch (error) {
					tell(ctx, `Revisione del goal non riuscita (${error instanceof Error ? error.message : "errore"}): parte com'è.`, "warning");
				} finally {
					ctx.ui.setWidget("goal-rewrite", undefined);
				}
			}
			// With a metric the number is the measure of done: no intent to write first.
			const createIntentAt = !metric && shouldCreateIntent(goalText) ? `${INTENTS_DIR}/${new Date().toISOString().slice(0, 10)}-${slugify(goalText.split(/\s+/).slice(0, 6).join(" "))}.md` : undefined;
			return start(ctx, { text: goalText, checks: goalChecks, max, continuations: 0, idleContinuations: 0, intentFile: createIntentAt, metric }, undefined, createIntentAt);
		},
	});
}
