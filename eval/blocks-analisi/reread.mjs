// After a fold, how often does the model repeat a tool call that sits inside a folded block (re-deriving what the summary lost)?
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { blockMessages } from "../../extensions/blocks.ts";
const root = path.join(os.homedir(), ".pi/agent/sessions");
const files = fs.readdirSync(root).flatMap((d) => fs.readdirSync(path.join(root, d)).filter((f) => f.endsWith(".acp.json")).map((f) => path.join(root, d, f.replace(/\.acp\.json$/, ""))));
const load = (f) => ({ entries: fs.readFileSync(f, "utf8").split("\n").filter(Boolean).flatMap((l) => { try { return [JSON.parse(l)]; } catch { return []; } }), state: JSON.parse(fs.readFileSync(f + ".acp.json", "utf8")) });
const norm = (c) => (c.name === "read" ? `read:${c.arguments?.path}` : `${c.name}:${JSON.stringify(c.arguments)}`).replace(/\s+/g, " ");
const idem = (c) => c.name === "read" || (c.name === "bash" && /^\s*(cat|rg|grep|head|tail|sed -n|ls|find|git (show|diff|log|status))\b/.test(String(c.arguments?.command ?? "")));
const skip = { has: (n) => false };
let tot = { calls: 0, repeat: 0, sessions: 0 }; const ex = [];
for (const f of files) {
  const { entries, state } = load(f);
  const active = (state.blocks ?? []).filter((b) => b.active);
  if (!active.length) continue;
  tot.sessions++;
  const asst = entries.filter((e) => e.message?.role === "assistant" && Array.isArray(e.message.content));
  for (const b of active) {
    const inside = new Map();
    for (const e of entries) {
      const ids = new Set((b.effectiveMessageIds ?? []).map((x) => String(x).split("#")[0]));
      if (e.message?.role === "assistant" && ids.has(String(e.id))) for (const c of e.message.content ?? []) if (c.type === "toolCall" && idem(c)) inside.set(norm(c), c.name);
    }
    let rep = 0, n = 0;
    for (const e of asst.filter((e) => Date.parse(e.timestamp) > b.createdAt)) for (const c of e.message.content) if (c.type === "toolCall" && idem(c)) { n++; if (inside.has(norm(c))) { rep++; if (ex.length < 14) ex.push(`${b.blockId} ${c.name} ${JSON.stringify(c.arguments).slice(0, 110)}`); } }
    tot.calls += n; tot.repeat += rep;
  }
}
console.log(tot); console.log(ex.join("\n"));
