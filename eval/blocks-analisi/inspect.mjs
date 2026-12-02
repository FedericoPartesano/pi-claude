// Dump one recall in full (recalled text, what the model did next) to judge usefulness by hand. usage: node inspect.mjs "<target prefix>"
import fs from "node:fs"; import path from "node:path"; import os from "node:os";
import { blockRecalls } from "../../extensions/blocks.ts";
const root = path.join(os.homedir(), ".pi/agent/sessions"), want = process.argv[2];
for (const d of fs.readdirSync(root)) for (const f0 of fs.readdirSync(path.join(root, d)).filter((f) => f.endsWith(".acp.json"))) {
  const f = path.join(root, d, f0.replace(/\.acp\.json$/, ""));
  const entries = fs.readFileSync(f, "utf8").split("\n").filter(Boolean).flatMap((l) => { try { return [JSON.parse(l)]; } catch { return []; } });
  const state = JSON.parse(fs.readFileSync(f + ".acp.json", "utf8"));
  for (const r of blockRecalls(state, entries)) {
    if (!r.target.startsWith(want)) continue;
    const i = entries.findIndex((e) => e.timestamp === r.at && e.message?.role === "assistant");
    const calls = entries[i].message.content.filter((c) => c.type === "toolCall"); const call = calls.find((c) => c.name === r.tool && String(c.arguments?.query ?? c.arguments?.blockId ?? "").startsWith(want)) ?? calls[0];
    const res = entries.slice(i + 1).find((e) => e.message?.toolCallId === call?.id);
    console.log("=== VERDETTO", r.verdict, "fresh", r.fresh, "hits", r.hits, "\nFILE", f0);
    console.log("--- RICHIAMATO:\n", (res?.message?.content ?? []).map((c) => c.text ?? "").join(" ").slice(0, 2500));
    console.log("--- DOPO:");
    for (const e of entries.slice(i + 1, i + 16)) { if (e.message?.role === "user") break; if (e.message?.role === "assistant") console.log("A:", (e.message.content ?? []).map((c) => c.text ?? (c.type === "toolCall" ? `[${c.name} ${JSON.stringify(c.arguments).slice(0, 350)}]` : "")).join(" ").slice(0, 900)); }
  }
}
