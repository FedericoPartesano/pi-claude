// Where the time goes in a driven task: node eval/browser-live/drive-timing.mjs [url]. Needs terminal-browser.
import { openEmbed } from "../../prototype/rpc-chat/tb-embed.mjs";
import { BrowserSession } from "../../extensions/browser/session.ts";
const url = process.argv[2] ?? "https://news.ycombinator.com";
const e = openEmbed({ url, geometry: () => ({ cols: 100, rows: 30, width: 1000, height: 600, cell: [10, 20] }), onFrame() {}, onTitle() {}, onExit() {} });
await new Promise((r) => setTimeout(r, 6000));
const s = new BrowserSession({});
const rows = [];
const t = async (name, f) => { const a = Date.now(); const out = await f(); rows.push({ name, ms: Date.now() - a, chars: String(out).length }); return String(out); };
await t("connect", () => s.connect().then(() => ""));
await t("open", () => s.open(url));
const snap = await t("snapshot", () => s.snapshot());
await t("snapshot again", () => s.snapshot());
await t("click role=link name=comments", () => s.act("role=link name=comments", "click"));
await t("snapshot after", () => s.snapshot());
console.table(rows);
e.close(); s.close(); process.exit();
