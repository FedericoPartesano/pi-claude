// Cache cost of folds on real sessions: rewrite of the prefix against what the fold saves, break-even vs turns to the next fold.
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { foldCosts } from "../../extensions/blocks.ts";
const root = path.join(os.homedir(), ".pi/agent/sessions");
const files = fs.readdirSync(root).flatMap((d) => fs.readdirSync(path.join(root, d)).filter((f) => f.endsWith(".acp.json")).map((f) => path.join(root, d, f.replace(/\.acp\.json$/, ""))));
const rows = []; let all = [];
for (const f of files) {
  const entries = fs.readFileSync(f, "utf8").split("\n").filter(Boolean).flatMap((l) => { try { return [JSON.parse(l)]; } catch { return []; } });
  const state = JSON.parse(fs.readFileSync(f + ".acp.json", "utf8"));
  const fc = foldCosts(state, entries);
  if (!fc.length) continue;
  all = all.concat(fc);
  const gain = fc.reduce((s, x) => s + x.savedUnits, 0), pay = fc.reduce((s, x) => s + x.costUnits, 0);
  rows.push({ sessione: path.basename(f).slice(0, 13), compressioni: fc.length, ripagate: fc.filter((x) => x.paid).length, "riscrittura (k tok)": Math.round(fc.reduce((s, x) => s + x.repay, 0) / 1000), "guadagno (k unità)": Math.round(gain / 1000), "costo (k unità)": Math.round(pay / 1000), rapporto: +(pay / gain).toFixed(2) });
}
console.table(rows);
const be = all.map((x) => x.breakeven).filter((x) => x !== null).sort((a, b) => a - b);
console.log({ folds: all.length, paid: all.filter((x) => x.paid).length, medianBreakeven: be[Math.floor(be.length / 2)], p90Breakeven: be[Math.floor(be.length * 0.9)], medianTurns: all.map((x) => x.turns).sort((a, b) => a - b)[Math.floor(all.length / 2)] });
console.log(all.filter((x) => !x.paid).map((x) => `${x.blockIds.join("+")} saved=${x.saved} repay=${x.repay} turns=${x.turns} be=${x.breakeven?.toFixed(1)}`).join("\n"));
