// Agreement between a human's labels (etichette.md), my labels and the heuristic verdict (soglia 3 al momento del campione).
import fs from "node:fs";
const key = JSON.parse(fs.readFileSync(new URL("./etichette-chiave.json", import.meta.url)));
const text = fs.readFileSync(process.argv[2] ?? new URL("./etichette.md", import.meta.url), "utf8");
const human = {};
for (const b of text.split(/^### /m).slice(1)) { const i = b.split(/\s/)[0], m = /^utile:\s*(s[iì]|no)(?=\s|$)/im.exec(b); if (m) human[i] = /^s/i.test(m[1]); }
const ids = Object.keys(key.mine).filter((i) => i in human);
const cm = (a, b) => { let tp = 0, fp = 0, fn = 0, tn = 0; for (const i of ids) { const p = a[i], t = b[i]; if (p && t) tp++; else if (p) fp++; else if (t) fn++; else tn++; } const n = ids.length, po = (tp + tn) / n, pe = ((tp + fp) * (tp + fn) + (fn + tn) * (fp + tn)) / (n * n); return { n, tp, fp, fn, tn, precisione: tp / (tp + fp || 1), richiamo: tp / (tp + fn || 1), accordo: po, kappa: pe === 1 ? 1 : (po - pe) / (1 - pe) }; };
const mine = Object.fromEntries(ids.map((i) => [i, !!key.mine[i]]));
console.log("etichettati:", ids.length, "di", Object.keys(key.mine).length);
console.log("euristica contro persona:", cm(key.heuristic, human));
console.log("mie etichette contro persona:", cm(mine, human));
