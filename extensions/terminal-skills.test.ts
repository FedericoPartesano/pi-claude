import assert from "node:assert/strict";
import { test } from "node:test";
import ext, { PANE_SKILLS, paneUnreachable, stripSkills } from "./terminal-skills.ts";

test("paneUnreachable: hc alone yes, herdr/tmux/plain terminal no", () => {
	assert.equal(paneUnreachable({ HC_TERMINAL_ID: "t2f", TERM_PROGRAM: "ghostty" }), true);
	assert.equal(paneUnreachable({ HC_TERMINAL_ID: "t2f", HERDR_PANE_ID: "w1:p1" }), false);
	assert.equal(paneUnreachable({ HC_TERMINAL_ID: "t2f", TMUX: "/tmp/tmux" }), false);
	assert.equal(paneUnreachable({ TERM_PROGRAM: "ghostty" }), false);
});

function run(env: NodeJS.ProcessEnv) {
	const saved = { ...process.env };
	for (const key of ["HC_TERMINAL_ID", "HERDR_PANE_ID", "TMUX"]) delete process.env[key];
	Object.assign(process.env, env);
	const handlers: ((event: unknown) => unknown)[] = [];
	try {
		ext({ on: (_name: string, fn: (event: unknown) => unknown) => handlers.push(fn) } as never);
	} finally {
		process.env = saved;
	}
	const skills = [{ name: "terminal-browser" }, { name: "debugging-and-error-recovery" }];
	for (const fn of handlers) fn({ systemPromptOptions: { skills } });
	return skills.map((s) => s.name);
}

const PROMPT = `<available_skills>
  <skill>
    <name>tdd</name>
    <description>a</description>
  </skill>
  <skill>
    <name>terminal-browser</name>
    <description>b</description>
    <location>/x/SKILL.md</location>
  </skill>
</available_skills>`;

test("stripSkills removes only the named entries", () => {
	const out = stripSkills(PROMPT, PANE_SKILLS);
	assert.ok(!out.includes("terminal-browser"));
	assert.ok(out.includes("<name>tdd</name>") && out.endsWith("</skill>\n</available_skills>"));
});

test("a prompt forced by an earlier handler is stripped too", () => {
	const saved = { ...process.env };
	process.env.HC_TERMINAL_ID = "t2f";
	delete process.env.HERDR_PANE_ID;
	delete process.env.TMUX;
	let handler: (event: unknown) => unknown = () => undefined;
	try {
		ext({ on: (_name: string, fn: (event: unknown) => unknown) => (handler = fn) } as never);
	} finally {
		process.env = saved;
	}
	const result = handler({ systemPromptOptions: { skills: [], forceSystemPrompt: PROMPT } }) as { systemPrompt: string };
	assert.ok(!result.systemPrompt.includes("terminal-browser"));
	assert.equal(handler({ systemPromptOptions: { skills: [] } }), undefined);
});

test("drops terminal-browser from the prompt only inside bare hc", () => {
	assert.deepEqual(run({ HC_TERMINAL_ID: "t2f" }), ["debugging-and-error-recovery"]);
	assert.deepEqual(run({ HC_TERMINAL_ID: "t2f", HERDR_PANE_ID: "w1:p1" }), ["terminal-browser", "debugging-and-error-recovery"]);
});
