/**
 * Loads Pi's upstream `subagent` extension (copied by install.sh to <agent dir>/optional-extensions/subagent) with its
 * tool wrapped by pi-ui's background registry: /now (alt+d) moves a running sub-agent call to the background, so the
 * user can keep talking to the model while the sub-agents work; their result arrives as a message when they end.
 * Same tool name, description and parameters: the prompt and its cache do not change.
 */
import { homedir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";
import { withBackground } from "../pi-ui/src/bg-tool.ts";

export const upstreamSubagent = (env: NodeJS.ProcessEnv = process.env) => join(env.PI_CODING_AGENT_DIR ?? join(homedir(), ".pi", "agent"), "optional-extensions", "subagent", "index.ts");

export default async function (pi: ExtensionAPI) {
	const mod = (await import(pathToFileURL(upstreamSubagent()).href)) as { default: (api: ExtensionAPI) => unknown };
	return mod.default(withBackground(pi, ["subagent"]));
}
