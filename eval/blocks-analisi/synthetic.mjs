// Synthetic labeled recalls with planted facts: the ground truth is built in, so accuracy of the "utile" verdict can be measured.
// Classes: what the recalled text holds, whether the summary already had it, and how much of it the model reuses afterwards.
import { blockRecalls } from "../../extensions/blocks.ts";
let seed = 7; const rnd = () => (seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296;
const pick = (a) => a[Math.floor(rnd() * a.length)];
const hex = () => Math.floor(rnd() * 0xfffff).toString(16).padStart(5, "0");
const FACTS = [() => `/srv/${pick(["app", "api", "edge"])}/conf-${hex()}.yaml`, () => `porta-${1000 + Math.floor(rnd() * 8999)}`, () => `scadenza-2027${String(1 + Math.floor(rnd() * 12)).padStart(2, "0")}${String(10 + Math.floor(rnd() * 18))}`, () => `id-${hex()}-${hex()}`, () => `${pick(["eu", "us", "ap"])}-west-${1 + Math.floor(rnd() * 3)}.node${hex()}`, () => `ticket_${hex()}`];
const facts = (n) => Array.from({ length: n }, () => pick(FACTS)());
const user = (id, t) => ({ type: "message", id, message: { role: "user", content: [{ type: "text", text: t }] } });
const call = (id, at, name, args, callId) => ({ type: "message", id, timestamp: at, message: { role: "assistant", content: [{ type: "text", text: "Controllo i blocchi." }, { type: "toolCall", id: callId, name, arguments: args }] } });
const res = (id, callId, t) => ({ type: "message", id, message: { role: "toolResult", toolCallId: callId, toolName: "x", content: [{ type: "text", text: t }] } });
const say = (id, t) => ({ type: "message", id, message: { role: "assistant", content: [{ type: "text", text: t }] } });
const filler = "Il servizio gira in produzione e il job notturno ha completato senza errori; nessuna anomalia segnalata dal monitoraggio.";

// truth: does the recall bring facts the model needed (true) or not (false)?
const CLASSES = {
  "dati nuovi, tutti riusati (4)": { truth: true, build: (f) => ({ summary: filler, recalled: `trovati: ${f.join(" ")} ${filler}`, answer: `Uso ${f.join(", ")} per rispondere.`, tool: "search_context" }) },
  "dati nuovi, 3 riusati su 4": { truth: true, build: (f) => ({ summary: filler, recalled: `trovati: ${f.join(" ")}`, answer: `Servono ${f.slice(0, 3).join(" e ")}.`, tool: "search_context" }) },
  "dati nuovi, 2 riusati": { truth: true, build: (f) => ({ summary: filler, recalled: `trovati: ${f.join(" ")}`, answer: `Conta solo ${f[0]} con ${f[1]}.`, tool: "search_context" }) },
  "dati nuovi, 1 riusato": { truth: true, build: (f) => ({ summary: filler, recalled: `trovati: ${f.join(" ")}`, answer: `Il dato chiave è ${f[0]}.`, tool: "search_context" }) },
  "dati già nel riassunto": { truth: false, build: (f) => ({ summary: `${filler} ${f.join(" ")}`, recalled: `trovati: ${f.join(" ")}`, answer: `Uso ${f.join(", ")}.`, tool: "search_context" }) },
  "trovati ma ignorati": { truth: false, build: (f) => ({ summary: filler, recalled: `trovati: ${f.join(" ")}`, answer: "Fatto, passo al resto del lavoro senza usare quei dati.", tool: "search_context" }) },
  "dati scritti dal modello nella ricerca": { truth: false, build: (f) => ({ summary: filler, recalled: `trovati: ${f.join(" ")}`, answer: `Confermo ${f.join(", ")}.`, tool: "search_context", query: f.join(" ") }) },
  "solo parole di contorno riusate": { truth: false, build: () => ({ summary: filler, recalled: "command: decompress blockid python3 json.loads description arguments content", answer: "Eseguo command con python3 e json.loads sul content.", tool: "search_context" }) },
  "risultato vuoto": { truth: false, build: () => ({ summary: filler, recalled: "No results", answer: "Niente.", tool: "search_context" }) },
};
const out = {}; let tp = 0, fp = 0, fn = 0, tn = 0; const miss = [];
for (const [name, { truth, build }] of Object.entries(CLASSES)) {
  out[name] = { n: 0, utile: 0 };
  for (let i = 0; i < 20; i++) {
    const f = facts(4); const c = build(f);
    const log = [user("u1", "Serve un dato di prima."), call("a1", "2026-12-01T10:00:00Z", c.tool, { query: c.query ?? "dato servizio" }, "c1"), res("r1", "c1", c.recalled), say("a2", c.answer)];
    const [r] = blockRecalls({ blocks: [{ blockId: "b1", summary: c.summary, active: true, compressedTokens: 4000, createdAt: 0 }] }, log);
    const pred = r?.verdict === "utile";
    out[name].n++; out[name].utile += pred ? 1 : 0;
    if (truth && pred) tp++; else if (!truth && pred) fp++; else if (truth && !pred) { fn++; if (miss.length < 3) miss.push([name, f.join(" ")]); } else tn++;
  }
}
console.table(out);
const prec = tp / (tp + fp), rec = tp / (tp + fn);
console.log({ tp, fp, fn, tn, precisione: +prec.toFixed(2), richiamo: +rec.toFixed(2), accuratezza: +((tp + tn) / (tp + fp + fn + tn)).toFixed(2) });
console.log("mancati:", miss);
