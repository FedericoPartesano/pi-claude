/**
 * Terminal skills guard: terminal-browser needs a pane it can find (herdr, tmux, or a real Ghostty/kitty window).
 * Inside an rc/hc terminal without herdr or tmux it always fails (it trusts the inherited TERM_PROGRAM and finds no
 * pane), so the skill is dropped from the prompt and the model uses the `browser` tool instead.
 * The environment never changes during a run, so the prompt stays stable for the cache.
 */
import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";

/** Skills that drive the terminal pane Pi runs in. */
export const PANE_SKILLS = new Set(["terminal-browser"]);

/** True when the pane-driving skills cannot work in this environment. */
export function paneUnreachable(env: NodeJS.ProcessEnv): boolean {
	if (env.HERDR_PANE_ID || env.TMUX) return false;
	return !!env.HC_TERMINAL_ID;
}

/** Removes the `<skill>` entries of the given names from a rendered prompt. */
export function stripSkills(prompt: string, names: ReadonlySet<string>): string {
	return prompt.replace(/\n?[ \t]*<skill>\s*<name>([^<]*)<\/name>[\s\S]*?<\/skill>/g, (block, name: string) => (names.has(name.trim()) ? "" : block));
}

export default function (pi: ExtensionAPI) {
	if (!paneUnreachable(process.env)) return;
	pi.on("before_agent_start", (event) => {
		const options = event.systemPromptOptions;
		for (let i = options.skills.length - 1; i >= 0; i--) if (PANE_SKILLS.has(options.skills[i].name)) options.skills.splice(i, 1);
		// An earlier handler (caveman, graph…) may have forced the whole prompt: the skills list no longer renders, so strip the text.
		if (options.forceSystemPrompt === undefined) return undefined;
		const next = stripSkills(options.forceSystemPrompt, PANE_SKILLS);
		return next === options.forceSystemPrompt ? undefined : { systemPrompt: next };
	});
}
