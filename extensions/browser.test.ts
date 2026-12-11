import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { findChrome } from "./browser/chrome.ts";
import browser, { normalizeUrl, siteOf, wantsBrowser } from "./browser.ts";
// The live view (state, stop, _signal, conditional waits) and the column that shows it are tested with the tool.
import "./browser-live.test.ts";
import "../pi-ui/test/browser-column.test.ts";

test("the tool turns on only for requests about the web", () => {
	for (const prompt of ["apri https://example.com e dimmi il titolo", "prova il login su localhost:3000", "fai uno screenshot della pagina", "controlla nel browser se il bottone funziona", "clicca su Salva nella dashboard"]) assert.ok(wantsBrowser(prompt), prompt);
	for (const prompt of ["sistema la funzione di login in auth.ts", "aggiungi un test per il carrello", "ok", "rinomina la variabile url in href"]) assert.ok(!wantsBrowser(prompt), prompt);
});

test("sites to confirm: the origin; local pages need none", () => {
	assert.equal(siteOf("https://shop.example.com/cart?x=1"), "https://shop.example.com");
	assert.equal(siteOf("http://localhost:3000/login"), "http://localhost:3000");
	assert.equal(siteOf("file:///tmp/a.html"), undefined);
	assert.equal(siteOf("about:blank"), undefined);
});

test("bare hosts get a scheme", () => {
	assert.equal(normalizeUrl("example.com"), "https://example.com");
	assert.equal(normalizeUrl("localhost:3000/x"), "http://localhost:3000/x");
	assert.equal(normalizeUrl("http://a.it"), "http://a.it");
	assert.equal(normalizeUrl("file:///tmp/a.html"), "file:///tmp/a.html");
});

test("auto mode step: external sites refused without asking (no Chrome started)", async () => {
	const tools: Record<string, any> = {};
	const pi = { on: () => {}, registerTool: (tool: any) => (tools[tool.name] = tool), registerCommand: () => {}, getActiveTools: () => [], setActiveTools: () => {} } as any;
	process.env.PI_AUTO_PHASE = "build";
	try {
		browser(pi);
		const ctx = { cwd: "/tmp", hasUI: false, ui: {} } as any;
		const result = await tools.browser.execute("1", { action: "open", url: "https://example.com" }, undefined, undefined, ctx);
		assert.match(result.content[0].text, /solo pagine locali.*https:\/\/example\.com/);
	} finally {
		delete process.env.PI_AUTO_PHASE;
	}
});

test("act with steps: a known sequence in one call; a covered click and a failing step are named", { skip: !findChrome() && "Chrome non installato", timeout: 60_000 }, async () => {
	process.env.PI_BROWSER_BACKEND = "chrome";
	process.env.PI_BROWSER_HEADLESS = "1";
	process.env.PI_BROWSER_ALLOW = "*";
	const dir = mkdtempSync(join(tmpdir(), "pi-browser-steps-"));
	process.env.PI_BROWSER_PROFILE = join(dir, "profile");
	writeFileSync(
		join(dir, "form.html"),
		`<title>Form</title><label>Nome <input id="n"></label><button onclick="document.getElementById('o').textContent='Ciao '+document.getElementById('n').value">Invia</button><p id="o">vuoto</p>
		<div style="position:fixed;inset:0;background:#fff" id="cover" role="dialog" aria-label="Cookie"></div><button onclick="document.getElementById('cover').remove()" style="position:fixed;z-index:9;top:0;left:0">Accetta</button>`,
	);
	const tools: Record<string, any> = {};
	const pi = { on: () => {}, registerTool: (tool: any) => (tools[tool.name] = tool), registerCommand: () => {}, getActiveTools: () => [], setActiveTools: () => {} } as any;
	browser(pi);
	const ctx = { cwd: dir, hasUI: false, ui: {} } as any;
	const run = async (params: object) => (await tools.browser.execute("1", params, undefined, undefined, ctx)).content[0].text as string;
	try {
		await run({ action: "open", url: `file://${join(dir, "form.html")}` });
		const covered = await run({ action: "act", ref: 'role=textbox name="Nome"', do: "click" });
		assert.match(covered, /coperto da «Cookie/, covered);
		const t0 = Date.now();
		const done = await run({ action: "act", steps: [{ ref: 'role=button name="Accetta"', do: "click" }, { ref: 'role=textbox name="Nome"', do: "type", text: "Ada" }, { ref: 'role=button name="Invia"', do: "click" }] });
		assert.match(done, /text "Ciao Ada"/, done);
		const failed = await run({ action: "act", steps: [{ ref: 'role=button name="Invia"', do: "click" }, { ref: 'role=button name="Inesistente"', do: "click" }] });
		assert.match(failed, /Passo 2 di 2.*dopo 1 riusciti.*Nessun elemento/, failed);
		assert.ok(Date.now() - t0 < 6000, `three steps in one call took ${Date.now() - t0} ms`);
	} finally {
		await run({ action: "close" });
	}
});
