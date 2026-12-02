// Dump a blind sample of real recalls (verdict hidden) for hand labeling; writes the key to /tmp/blocks-key.json.
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { blockRecalls } from "../../extensions/blocks.ts";
const root = path.join(os.homedir(), ".pi/agent/sessions");
const files = fs.readdirSync(root).flatMap((d) => fs.readdirSync(path.join(root, d)).filter((f) => f.endsWith(".acp.json")).map((f) => path.join(root, d, f.replace(/\.acp\.json$/, ""))));
const all = [];
for (const f of files) {
  const entries = fs.readFileSync(f, "utf8").split("\n").filter(Boolean).flatMap((l) => { try { return [JSON.parse(l)]; } catch { return []; } });
  const state = JSON.parse(fs.readFileSync(f + ".acp.json", "utf8"));
  for (const r of blockRecalls(state, entries)) {
    if (r.verdict !== "utile" && r.verdict !== "nessun dato nuovo") continue;
    const i = entries.findIndex((e) => e.timestamp === r.at && e.message?.role === "assistant");
    if (i < 0) continue;
    const call = entries[i].message.content.find((c) => c.type === "toolCall" && (c.name === r.tool || r.tool === "codemode"));
    const resE = entries.slice(i + 1).find((e) => e.message?.toolCallId === call?.id);
    const body = (resE?.message?.content ?? []).map((c) => c.text ?? "").join(" ");
    const next = []; for (const e of entries.slice(i + 1, i + 14)) { if (e.message?.role === "user") break; if (e.message?.role === "assistant") next.push((e.message.content ?? []).map((c) => c.text ?? (c.type === "toolCall" ? `[${c.name} ${JSON.stringify(c.arguments).slice(0, 120)}]` : "")).join(" ")); }
    all.push({ f: path.basename(f).slice(0, 13), r, body, next: next.join(" | ") });
  }
}
let seed = 11; const rnd = () => (seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296;
const u = all.filter((x) => x.r.verdict === "utile"), n = all.filter((x) => x.r.verdict !== "utile");
const shuffle = (a) => a.map((x) => [rnd(), x]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
const sample = shuffle([...shuffle(u).slice(0, 14), ...shuffle(n).slice(0, 14)]);
fs.writeFileSync("/tmp/blocks-key.json", JSON.stringify(sample.map((x, i) => ({ i, verdict: x.r.verdict, hits: x.r.hits, fresh: x.r.fresh }))));
console.error(all.length, "candidates", u.length, "utile", n.length, "nessun dato nuovo");
sample.forEach((x, i) => console.log(`### ${i} [${x.r.tool} ${x.r.target.slice(0, 60)}]\nPERCHE: ${x.r.why.slice(0, 160)}\nRISULTATO: ${x.body.replace(/\s+/g, " ").slice(0, 260)}\nDOPO: ${x.next.replace(/\s+/g, " ").slice(0, 300)}\n`));
