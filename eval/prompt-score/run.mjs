import { readFileSync } from "node:fs";
import { execSync } from "node:child_process";
const { reviewPrompt, scoreGoal } = await import(process.argv[2]);
const files = execSync("find ~/.pi/agent/sessions -name '*.jsonl'").toString().trim().split("\n");
const prompts = new Map();
for (const f of files) { let seenAssistant = false; for (const line of readFileSync(f, "utf8").split("\n")) {
  if (line.includes('"role":"assistant"')) seenAssistant = true;
  if (!line.includes('"role":"user"')) continue;
  try { const m = JSON.parse(line).message; const c = typeof m.content === "string" ? m.content : m.content.filter(p => p.type === "text").map(p => p.text).join("\n");
    if (c && !c.startsWith("Ricordi pertinenti") && !c.startsWith("Intent in corso") && !c.startsWith("<") && c.length < 4000 && !prompts.has(c.trim())) prompts.set(c.trim(), !seenAssistant); } catch {}
} }
const flagged = [...prompts].filter(([p, fresh]) => !p.startsWith("Goal:") && reviewPrompt(p, { fresh }).length).map(([p]) => p);
const freshCount = [...prompts.values()].filter(Boolean).length; console.log("fresh prompts", freshCount);
const goals = [...prompts.keys()].filter(p => p.startsWith("Goal: ")).map(p => p.slice(6).split("\n")[0]);
console.log(JSON.stringify({ total: prompts.size, flagged: flagged.length, goals: goals.length }));
for (const p of flagged) console.log("FLAG", JSON.stringify(p.slice(0, 140)), "→", reviewPrompt(p, { fresh: prompts.get(p) }).map(t => t.slice(0, 22)).join(" | "));
const hist = [0,0,0,0,0,0]; for (const g of goals) hist[scoreGoal(g).score]++;
console.log("goal score hist 1..5:", hist.slice(1).join(" "));
for (const g of goals.slice(0, 12)) console.log("GOAL", scoreGoal(g).score, JSON.stringify(g.slice(0, 110)));
