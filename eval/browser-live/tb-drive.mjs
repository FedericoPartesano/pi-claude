// Smoke: Pi's BrowserSession drives the page of a /tb embed (CDP attach to terminal-browser). Needs the binary; run: node eval/browser-live/tb-drive.mjs
import { openEmbed } from "../../prototype/rpc-chat/tb-embed.mjs";
import { BrowserSession } from "../../extensions/browser/session.ts";
const e = openEmbed({ url:"https://example.com", geometry:()=>({cols:80,rows:24,width:800,height:480,cell:[10,20]}), onFrame(){}, onTitle(){}, onExit(){}});
await new Promise(r=>setTimeout(r,5000));
const s = new BrowserSession();
try {
  const snap = await s.snapshot();
  console.log("SNAP:", snap.slice(0,300));
  const ref = snap.match(/\[(e\d+)\][^\n]*link/i)?.[1] ?? snap.match(/(e\d+)/)?.[1];
  console.log("REF", ref);
  console.log("ACT:", await s.act(ref, "click"));
  console.log("AFTER:", (await s.snapshot()).slice(0,200));
} catch (x) { console.log("ERR", x.message) }
e.close(); process.exit();
