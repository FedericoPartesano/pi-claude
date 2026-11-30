import { test } from "node:test";
import assert from "node:assert/strict";
import { chmodSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import rewriteExtension, { cleanMessage, parseRewrite, rewriteGoal, rewriteMessage, rewritePrompt, rewriteTarget, rewrittenCommand } from "./goal-rewrite.ts";
import { parseGoalArgs } from "./goal.ts";

test("the prompt carries instructions, the chat and the goal", () => {
	const prompt = rewritePrompt("User: il login non va\n\nAssistant: è in src/auth.ts", "# Progetto\nTest: npm test", "sistema il login");
	assert.match(prompt, /<project_instructions>\n# Progetto/);
	assert.match(prompt, /<conversation>\nUser: il login non va/);
	assert.match(prompt, /<goal>sistema il login<\/goal>/);
	assert.match(rewritePrompt("", "", "x"), /first message of the session/);
	assert.doesNotMatch(rewritePrompt("", "", "x"), /project_instructions/);
});

test("a long chat keeps its newest part", () => {
	const prompt = rewritePrompt(`${"vecchio ".repeat(20_000)}NUOVO`, "", "x");
	assert.match(prompt, /…/);
	assert.match(prompt, /NUOVO/);
	assert.ok(prompt.length < 125_000);
});

test("reads the two-line answer", () => {
	assert.deepEqual(parseRewrite("CHECK: `node --test src/auth.test.ts`\nGOAL: il login in src/auth.ts accetta token scaduti"), { goal: "il login in src/auth.ts accetta token scaduti", check: "node --test src/auth.test.ts" });
	assert.deepEqual(parseRewrite("CHECK: none\nGOAL: chiudi i punti aperti"), { goal: "chiudi i punti aperti" });
	assert.deepEqual(parseRewrite("CHECK: nessuno.\nGOAL: x"), { goal: "x" });
	assert.equal(parseRewrite("Ecco il goal riscritto."), undefined);
});

test("the goal text cannot break the /goal arguments", () => {
	const parsed = parseRewrite('CHECK: none\nGOAL: usa "npm test" e non --max\ndue righe');
	assert.equal(parsed?.goal, "usa 'npm test' e non max due righe");
});

test("the command round-trips through parseGoalArgs with the user's flags", () => {
	const command = rewrittenCommand({ goal: "il login passa i test", check: "node --test 'a b.test.ts'" }, { checks: ["npm run lint"], max: 8 });
	assert.equal(command, `/goal --check 'npm run lint' --check "node --test 'a b.test.ts'" --max 8 il login passa i test`);
	assert.deepEqual(parseGoalArgs(command.slice("/goal ".length)), { action: "start", text: "il login passa i test", checks: ["npm run lint", "node --test 'a b.test.ts'"], max: 8 });
});

test("--now skips the rewrite", () => {
	assert.deepEqual(parseGoalArgs("--now chiudi i punti"), { action: "start", text: "chiudi i punti", checks: [], max: undefined, now: true });
});

test("asks claude with the rewrite system prompt and thinking on", async () => {
	const dir = mkdtempSync(join(tmpdir(), "goal-rewrite-"));
	const fake = join(dir, "claude");
	writeFileSync(fake, `#!/bin/sh\necho "$@" > "${dir}/args"\nenv > "${dir}/env"\ncat > "${dir}/stdin"\nprintf 'CHECK: npm test\\nGOAL: mirato\\n'\n`);
	chmodSync(fake, 0o755);
	writeFileSync(join(dir, "CLAUDE.md"), "# Regole del progetto");
	process.env.PI_CLAUDE_BINARY = fake;
	try {
		const branch = [{ type: "message", message: { role: "user", content: "il login non va" } }];
		assert.deepEqual(await rewriteGoal("sistema il login", branch, dir), { goal: "mirato", check: "npm test" });
		const { readFileSync } = await import("node:fs");
		assert.match(readFileSync(join(dir, "args"), "utf8"), /--model opus .*You rewrite the goal/);
		assert.doesNotMatch(readFileSync(join(dir, "env"), "utf8"), /CLAUDE_CODE_DISABLE_THINKING/);
		const stdin = readFileSync(join(dir, "stdin"), "utf8");
		assert.match(stdin, /# Regole del progetto/);
		assert.match(stdin, /User: il login non va/);
	} finally {
		delete process.env.PI_CLAUDE_BINARY;
	}
});

test("the key picks what to rewrite from the editor text", () => {
	assert.deepEqual(rewriteTarget("  sistema il login "), { kind: "message", body: "sistema il login" });
	assert.deepEqual(rewriteTarget("/goal --max 3 indaga"), { kind: "goal", body: "--max 3 indaga" });
	assert.equal(rewriteTarget("").kind, "skip");
	assert.equal(rewriteTarget("/compact").kind, "skip");
});

test("a message prompt asks for the message only", () => {
	const prompt = rewritePrompt("User: ciao", "", "sistemalo", "message");
	assert.match(prompt, /<message>sistemalo<\/message>/);
	assert.doesNotMatch(prompt, /<goal>|CHECK:/);
});

test("cleans a stray wrapper from the rewritten message", () => {
	assert.equal(cleanMessage('  "Correggi src/auth.ts"  '), "Correggi src/auth.ts");
	assert.equal(cleanMessage("```\nCorreggi\nsrc/auth.ts\n```"), "Correggi\nsrc/auth.ts");
	assert.equal(cleanMessage("Usa \"npm test\" per verificare"), 'Usa "npm test" per verificare');
});

function fakeClaude(answer: string) {
	const dir = mkdtempSync(join(tmpdir(), "prompt-rewrite-"));
	const fake = join(dir, "claude");
	writeFileSync(fake, `#!/bin/sh\necho "$@" > "${dir}/args"\ncat > /dev/null\nprintf '%s' '${answer}'\n`);
	chmodSync(fake, 0o755);
	process.env.PI_CLAUDE_BINARY = fake;
	return dir;
}

test("rewriteMessage uses the prompt system prompt", async () => {
	const dir = fakeClaude("Correggi src/auth.ts");
	try {
		assert.equal(await rewriteMessage("correggilo", [], dir), "Correggi src/auth.ts");
		const { readFileSync } = await import("node:fs");
		assert.match(readFileSync(join(dir, "args"), "utf8"), /You rewrite the message/);
	} finally {
		delete process.env.PI_CLAUDE_BINARY;
	}
});

function keyHarness(editor: string) {
	let handler: ((ctx: unknown) => Promise<void>) | undefined;
	let key = "";
	rewriteExtension({ registerShortcut: (k: string, o: { handler: (ctx: unknown) => Promise<void> }) => ((key = k), (handler = o.handler)) } as never);
	const state = { editor, notes: [] as string[], widgets: [] as unknown[] };
	const ctx = {
		mode: "tui",
		cwd: tmpdir(),
		sessionManager: { getBranch: () => [] },
		ui: {
			getEditorText: () => state.editor,
			setEditorText: (text: string) => (state.editor = text),
			notify: (text: string) => state.notes.push(text),
			setWidget: (_id: string, lines: unknown) => state.widgets.push(lines),
		},
	};
	return { key, press: () => handler!(ctx), state };
}

test("the key replaces the editor text with the rewrite", async () => {
	fakeClaude("Correggi src/auth.ts: i token scaduti vanno rinnovati");
	try {
		const h = keyHarness("correggilo");
		assert.equal(h.key, "alt+i");
		await h.press();
		assert.equal(h.state.editor, "Correggi src/auth.ts: i token scaduti vanno rinnovati");
		assert.equal(h.state.widgets.at(-1), undefined);
	} finally {
		delete process.env.PI_CLAUDE_BINARY;
	}
});

test("a /goal comes back with --now so it is not rewritten twice", async () => {
	fakeClaude("CHECK: npm test\nGOAL: il login rinnova i token");
	try {
		const h = keyHarness("/goal --max 4 sistema il login");
		await h.press();
		assert.equal(h.state.editor, "/goal --now --check 'npm test' --max 4 il login rinnova i token");
	} finally {
		delete process.env.PI_CLAUDE_BINARY;
	}
});

test("other commands, empty text and failures leave the editor alone", async () => {
	const skip = keyHarness("/compact");
	await skip.press();
	assert.equal(skip.state.editor, "/compact");
	assert.match(skip.state.notes[0], /comandi non si riscrivono/);
	fakeClaude("");
	try {
		const failed = keyHarness("correggilo");
		await failed.press();
		assert.equal(failed.state.editor, "correggilo");
		assert.match(failed.state.notes[0], /Riscrittura non riuscita/);
	} finally {
		delete process.env.PI_CLAUDE_BINARY;
	}
});
