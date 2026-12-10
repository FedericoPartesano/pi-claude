// Measures the screencast the live column receives: frames/s, bytes/frame, decode+encode cost of the kitty
// transmit, for an animated SPA-like page and a text-heavy page. Not a terminal render: that part is the user's.
import { BrowserSession } from "../../extensions/browser/session.ts";
import { performance } from "node:perf_hooks";

const animated = new URL('./pages/animata.html', import.meta.url).href;
const still = new URL('./pages/testo.html', import.meta.url).href;

async function run(name, url, ms) {
	const session = new BrowserSession({ headless: process.env.HEADED ? false : true });
	let n = 0, bytes = 0, encodeMs = 0;
	const stamps = [];
	session.watch((png) => {
		const t = performance.now();
		const buf = Buffer.from(png, "base64");
		// what the kitty path does per frame: base64 chunks of 4096 inside APC sequences
		const chunks = Math.ceil(png.length / 4096);
		let out = 0;
		for (let i = 0; i < chunks; i++) out += png.slice(i * 4096, (i + 1) * 4096).length + 8;
		encodeMs += performance.now() - t;
		n++; bytes += buf.length; stamps.push(t);
		void out;
	});
	await session.open(url);
	await new Promise((r) => setTimeout(r, ms));
	const cpu0 = process.cpuUsage();
	await new Promise((r) => setTimeout(r, 0));
	const gaps = stamps.slice(1).map((t, i) => t - stamps[i]).sort((a, b) => a - b);
	const p = (q) => (gaps.length ? gaps[Math.min(gaps.length - 1, Math.floor(gaps.length * q))].toFixed(0) : "-");
	console.log(JSON.stringify({ name, frames: n, fps: +(n / (ms / 1000)).toFixed(1), kbPerFrame: n ? +(bytes / n / 1024).toFixed(1) : 0, gapMsP50: p(0.5), gapMsP95: p(0.95), perFrameCpuMs: n ? +(encodeMs / n).toFixed(3) : 0 }));
	void cpu0;
	await session.close?.();
}
await run("animata+testo", animated, 5000);
await run("testo fermo", still, 3000);
process.exit(0);
