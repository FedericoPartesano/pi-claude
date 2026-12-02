// Exploration: facts lost by summaries and "non so" phrases after folds, on real sessions.
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { blockMessages, blockRecalls, foldCosts } from "../../extensions/blocks.ts";
const root = path.join(os.homedir(), ".pi/agent/sessions");
const files = fs.readdirSync(root).flatMap((d) => fs.readdirSync(path.join(root, d)).filter((f) => f.endsWith(".acp.json")).map((f) => path.join(root, d, f.replace(/\.acp\.json$/, ""))));
const load = (f) => ({ entries: fs.readFileSync(f, "utf8").split("\n").filter(Boolean).flatMap((l) => { try { return [JSON.parse(l)]; } catch { return []; } }), state: JSON.parse(fs.readFileSync(f + ".acp.json", "utf8")) });
const fact = (t) => /[\/._]|\d{3,}/.test(t) && t.length >= 4 && t.length <= 60;
const ftoks = (text) => new Set((text.toLowerCase().match(/[a-z0-9_.\/-]+/g) ?? []).map((w) => w.replace(/^[./-]+|[./-]+$/g, "")).filter((w) => fact(w) && !/^m\d{5}$/.test(w) && !/^\d{1,2}[:.]\d{2}/.test(w)));
const UNK = /\b(non (so|ricordo|ho più|dispongo|conosco)|non è (più )?(disponibile|noto)|(i|I) (don'?t|do not) (know|remember|have)|no longer (have|available)|lost (in|to) (the )?(compress|fold)|è stato compress|was compressed|folded away)/i;
let tot = { blocks: 0, lost: 0, facts: 0, lostReused: 0, unk: 0, unkNoRecall: 0 };
const rows = [];
for (const f of files) {
  const { entries, state } = load(f);
  const blocks = (state.blocks ?? []);
  if (!blocks.length) continue;
  const asst = entries.filter((e) => e.message?.role === "assistant");
  const after = (t) => asst.filter((e) => Date.parse(e.timestamp) > t).map((e) => JSON.stringify(e.message.content).replace(/\\[nrt]/g, " ")).join("\n");
  for (const b of blocks.filter((b) => b.active)) {
    const msgs = blockMessages(state, entries, b.blockId) ?? [];
    const orig = msgs.flatMap((m) => m.parts.map((p) => p.text)).join("\n");
    const facts = ftoks(orig), sum = ftoks(b.summary ?? "");
    const lost = [...facts].filter((x) => !sum.has(x) && !(b.summary ?? "").toLowerCase().includes(x));
    const later = ftoks(after(b.createdAt));
    const reused = lost.filter((x) => later.has(x));
    tot.blocks++; tot.facts += facts.size; tot.lost += lost.length; tot.lostReused += reused.length;
    rows.push({ s: path.basename(f).slice(0, 19), b: b.blockId, facts: facts.size, lost: lost.length, reused: reused.length, ex: reused.slice(0, 4).join(",") });
  }
  // "non so" phrases in assistant text after the first fold
  const first = Math.min(...blocks.map((b) => b.createdAt));
  const hits = asst.filter((e) => Date.parse(e.timestamp) > first).map((e) => ({ e, txt: (e.message.content ?? []).filter?.((c) => c.type === "text").map((c) => c.text).join(" ") ?? "" })).filter((x) => UNK.test(x.txt));
  for (const h of hits) { tot.unk++; if (rows.length < 400) console.log("UNK", path.basename(f).slice(0, 12), JSON.stringify(h.txt.match(UNK)?.[0]), "|", h.txt.slice(Math.max(0, h.txt.search(UNK) - 60), h.txt.search(UNK) + 100).replace(/\s+/g, " ")); }
}
console.table(rows.slice(0, 40));
console.log(tot);
