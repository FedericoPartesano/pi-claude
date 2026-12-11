/**
 * One browser session: a Chrome (started or attached), its page, the ref table and the last snapshot. Every method
 * returns the text the model reads: a compact snapshot after opening a page, only the difference after an action.
 */
import { mkdirSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { CdpPage, pageTarget, sleep } from "./cdp.ts";
import { startChrome, type RunningChrome } from "./chrome.ts";
import { compactSnapshot, diffSnapshot, findBySelector, nameOf, parseSelector, RefTable, type AXNode } from "./snapshot.ts";

const KEYS: Record<string, { key: string; code: string; keyCode: number; text?: string }> = {
	Enter: { key: "Enter", code: "Enter", keyCode: 13, text: "\r" },
	Tab: { key: "Tab", code: "Tab", keyCode: 9 },
	Escape: { key: "Escape", code: "Escape", keyCode: 27 },
	Backspace: { key: "Backspace", code: "Backspace", keyCode: 8 },
	ArrowDown: { key: "ArrowDown", code: "ArrowDown", keyCode: 40 },
	ArrowUp: { key: "ArrowUp", code: "ArrowUp", keyCode: 38 },
	ArrowLeft: { key: "ArrowLeft", code: "ArrowLeft", keyCode: 37 },
	ArrowRight: { key: "ArrowRight", code: "ArrowRight", keyCode: 39 },
	PageDown: { key: "PageDown", code: "PageDown", keyCode: 34 },
	PageUp: { key: "PageUp", code: "PageUp", keyCode: 33 },
};

export type ActKind = "click" | "type" | "select" | "press" | "hover";

/** Poll interval while waiting on a condition (a page loading, a Chrome reconnecting). */
const POLL_MS = 100;
/** The DOM counts as settled after this long without a mutation; a page that never settles is let go after the ceiling. */
const QUIET_MS = 120;
const QUIET_CEILING_MS = 1000;
const QUIET_PROBE = `new Promise((resolve) => {
	let timer;
	const done = () => { observer.disconnect(); clearTimeout(timer); resolve(true); };
	const bump = () => { clearTimeout(timer); timer = setTimeout(done, ${QUIET_MS}); };
	const observer = new MutationObserver(bump);
	observer.observe(document, { subtree: true, childList: true, attributes: true, characterData: true });
	bump();
	setTimeout(done, ${QUIET_CEILING_MS});
})`;
const clip = (text: string, max: number) => (text.length <= max ? text : `${text.slice(0, max)}… (${text.length - max} caratteri in più)`);

export class BrowserSession {
	private chrome?: RunningChrome;
	private page?: CdpPage;
	private refs = new RefTable();
	private last = "";
	private url = "";
	private logLines: string[] = [];
	readonly shotsDir: string;
	/** Where downloads land (the project's .pi/downloads): no dialog, and Pi can list them. */
	readonly downloadsDir?: string;

	/** Called with every new frame (base64 PNG) once watch() is set: the live view in Pi's own screen. */
	private onFrame?: (png: string) => void;
	/** The step being driven (stop / take-over / Pi's own _signal): commands and waits end when it aborts. */
	private signal?: AbortSignal;
	/** Chrome without a window: the page is shown inside Pi instead. */
	headless: boolean | undefined;
	openTerminal: (() => void | Promise<void>) | undefined;

	constructor(options: { shotsDir?: string; downloadsDir?: string; headless?: boolean; openTerminal?: () => void | Promise<void> } = {}) {
		this.headless = options.headless;
		this.openTerminal = options.openTerminal;
		this.shotsDir = options.shotsDir ?? join(homedir(), ".cache", "pi-browser", "shots");
		this.downloadsDir = options.downloadsDir;
	}

	/** Files downloaded so far, newest first (size, time). */
	downloads(): string {
		if (!this.downloadsDir) return "(cartella dei download non impostata)";
		let files: { name: string; size: number; time: number }[] = [];
		try {
			files = readdirSync(this.downloadsDir)
				.filter((name) => !name.endsWith(".crdownload"))
				.map((name) => {
					const stat = statSync(join(this.downloadsDir!, name));
					return { name, size: stat.size, time: stat.mtimeMs };
				})
				.sort((a, b) => b.time - a.time);
		} catch {
			// Nothing downloaded yet.
		}
		if (!files.length) return `Nessun download in ${this.downloadsDir}`;
		return files.slice(0, 30).map((file) => `${join(this.downloadsDir!, file.name)} · ${Math.max(1, Math.round(file.size / 1024))} KB · ${new Date(file.time).toLocaleString("it-IT")}`).join("\n");
	}

	get attached(): boolean {
		return Boolean(this.chrome?.attached);
	}

	get currentUrl(): string {
		return this.url;
	}

	/** Runs one of Pi's steps with its abort signal on every command and wait (and on the pages it reconnects to). */
	private async scoped<T>(signal: AbortSignal | undefined, step: () => Promise<T>): Promise<T> {
		this.signal = signal;
		if (this.page) this.page.signal = signal;
		try {
			return await step();
		} finally {
			if (this.signal === signal) {
				this.signal = undefined;
				if (this.page) this.page.signal = undefined;
			}
		}
	}

	private async ensure(): Promise<CdpPage> {
		if (this.page && !this.page.closed) return this.page;
		this.chrome ??= await startChrome({ headless: this.headless, openTerminal: this.openTerminal });
		const target = await pageTarget(this.chrome.endpoint, undefined, this.chrome.targetId);
		const page = await CdpPage.connect(target.webSocketDebuggerUrl);
		await Promise.all([page.send("Page.enable"), page.send("DOM.enable"), page.send("Accessibility.enable"), page.send("Runtime.enable"), page.send("Log.enable")]);
		const log = (line: string) => {
			this.logLines.push(clip(line.replace(/\s+/g, " "), 300));
			if (this.logLines.length > 50) this.logLines.shift();
		};
		page.on("Runtime.consoleAPICalled", (event) => {
			if (event.type === "error" || event.type === "warning") log(`console.${event.type}: ${(event.args ?? []).map((arg: { value?: unknown; description?: string }) => arg.value ?? arg.description ?? "").join(" ")}`);
		});
		page.on("Runtime.exceptionThrown", (event) => log(`eccezione: ${event.exceptionDetails?.exception?.description ?? event.exceptionDetails?.text ?? ""}`));
		page.on("Log.entryAdded", (event) => {
			if (event.entry?.level === "error") log(`${event.entry.source}: ${event.entry.text}${event.entry.url ? ` (${event.entry.url})` : ""}`);
		});
		if (this.downloadsDir) {
			mkdirSync(this.downloadsDir, { recursive: true });
			// Chrome: save without asking (Pi Desk sets this itself; there the Browser domain may be missing).
			await page.send("Browser.setDownloadBehavior", { behavior: "allow", downloadPath: this.downloadsDir }).catch(() => undefined);
		}
		page.signal = this.signal;
		this.page = page;
		this.url = target.url;
		if (this.onFrame) this.startScreencast(page);
		return page;
	}

	/** Frames of the page as it changes (PNG, ≤ 900 px wide). watch(undefined) stops. */
	watch(onFrame: ((png: string) => void) | undefined): void {
		this.onFrame = onFrame;
		if (!this.page || this.page.closed) return;
		if (onFrame) this.startScreencast(this.page);
		else void this.page.send("Page.stopScreencast").catch(() => undefined);
	}

	private framed = new WeakSet<CdpPage>();

	private startScreencast(page: CdpPage): void {
		if (!this.framed.has(page)) {
			this.framed.add(page);
			page.on("Page.screencastFrame", (frame: { data: string; sessionId: number }) => {
				this.onFrame?.(frame.data);
				void page.send("Page.screencastFrameAck", { sessionId: frame.sessionId }).catch(() => undefined);
			});
		}
		void page.send("Page.startScreencast", { format: "png", maxWidth: 900, maxHeight: 900, everyNthFrame: 2 }).catch(() => undefined);
		// A page that does not change sends no frame: one screenshot now, so the view never waits on a still page.
		void page.send<{ data: string }>("Page.captureScreenshot", { format: "png" }).then((shot) => this.onFrame?.(shot.data)).catch(() => undefined);
	}

	/** Connects now (to the open terminal-browser tab, or a new Chrome) so the live view shows the page before any tool call. */
	async connect(): Promise<void> {
		await this.ensure();
	}

	private async readTree(scopeRef?: string): Promise<string> {
		const page = await this.ensure();
		const { nodes } = await page.send<{ nodes: AXNode[] }>("Accessibility.getFullAXTree");
		let list = nodes;
		if (scopeRef) {
			const backend = this.refs.backendId(scopeRef);
			const root = backend === undefined ? undefined : nodes.find((node) => node.backendDOMNodeId === backend);
			if (!root) throw new Error(`Riferimento ${scopeRef} non trovato: rileggi la pagina con snapshot.`);
			const byId = new Map(nodes.map((node) => [node.nodeId, node]));
			const keep: AXNode[] = [];
			const walk = (node: AXNode | undefined) => {
				if (!node) return;
				keep.push(node);
				for (const child of node.childIds ?? []) walk(byId.get(child));
			};
			walk({ ...root, role: { value: "group" } });
			list = keep;
		}
		return compactSnapshot(list, this.refs);
	}

	/**
	 * Resolves when the page's DOM has been still for a short while (a MutationObserver in the page), or after a
	 * ceiling for pages that never settle. A wait on a condition, not a fixed pause: a still page costs ~QUIET_MS.
	 * A navigation destroys the page context: that is the end of the wait, not an error.
	 */
	private async quiet(page: CdpPage): Promise<void> {
		await page.send("Runtime.evaluate", { expression: QUIET_PROBE, awaitPromise: true, returnByValue: true }).catch((error: Error) => {
			if (this.signal?.aborted) throw error;
		});
	}

	/** After a navigation started: until the document is complete (polled, not a fixed pause), then quiet. */
	private async loaded(page: CdpPage, timeoutMs: number): Promise<void> {
		const deadline = Date.now() + timeoutMs;
		while (Date.now() < deadline) {
			const state = await page.send<{ result: { value?: string } }>("Runtime.evaluate", { expression: "document.readyState", returnByValue: true }).then((reply) => reply.result.value, () => undefined);
			if (state === "complete") break;
			if (!(await sleep(POLL_MS, this.signal))) break;
		}
		await this.quiet(page);
	}

	/** A new page target after the socket dropped: tried until it answers (up to ~5 s), not after a fixed pause. */
	private async reconnect(): Promise<void> {
		const deadline = Date.now() + 5000;
		for (;;) {
			try {
				await this.ensure();
				return;
			} catch (error) {
				if (Date.now() >= deadline || this.signal?.aborted) throw error;
				await sleep(POLL_MS, this.signal);
			}
		}
	}

	private header(): string {
		return `${this.url}`;
	}

	async open(url: string, signal?: AbortSignal): Promise<string> {
		return this.scoped(signal, () => this.openPage(url));
	}

	private async openPage(url: string): Promise<string> {
		const page = await this.ensure();
		const loaded = page.once("Page.loadEventFired", 20_000);
		const result = await page.send<{ errorText?: string }>("Page.navigate", { url });
		if (result.errorText) throw new Error(`Pagina non aperta: ${result.errorText}`);
		await loaded;
		await this.quiet(page);
		this.refs.reset();
		this.url = await this.location();
		this.last = await this.readTree();
		return `${this.header()}\n${this.last}`;
	}

	async snapshot(scope?: string, signal?: AbortSignal): Promise<string> {
		return this.scoped(signal, () => this.readPage(scope));
	}

	private async readPage(scope?: string): Promise<string> {
		const text = await this.readTree(scope);
		if (!scope) {
			this.url = await this.location();
			this.last = text;
		}
		return `${this.header()}${scope ? ` · ${scope}` : ""}\n${text}`;
	}

	private async location(): Promise<string> {
		const page = await this.ensure();
		const { result } = await page.send<{ result: { value?: string } }>("Runtime.evaluate", { expression: "location.href", returnByValue: true });
		return result.value ?? this.url;
	}

	/** Acts on a ref, then returns what changed (a whole snapshot when the page navigated). */
	async act(ref: string, kind: ActKind, text?: string, signal?: AbortSignal): Promise<string> {
		return this.scoped(signal, () => this.perform(ref, kind, text));
	}

	/** A selector (`role=link name="Salva"`) becomes a ref: one match only, else the candidates are listed. */
	private async resolveSelector(ref: string): Promise<string> {
		const selector = parseSelector(ref);
		if (!selector) return ref;
		const page = await this.ensure();
		const { nodes } = await page.send<{ nodes: AXNode[] }>("Accessibility.getFullAXTree");
		const hits = findBySelector(nodes, selector);
		if (!hits.length) throw new Error(`Nessun elemento per «${ref}»: rileggi la pagina con snapshot.`);
		if (hits.length > 1) throw new Error(`«${ref}» corrisponde a ${hits.length} elementi: ${hits.slice(0, 5).map((hit) => `[${this.refs.refFor(hit.backendId)}] ${hit.role} "${hit.name.slice(0, 40)}"`).join(", ")}. Usa uno di questi ref.`);
		return this.refs.refFor(hits[0].backendId);
	}

	/** The click lands on the target or inside/around it; if another element covers the point, say which (a banner, a modal). */
	private async assertReachable(page: CdpPage, backendNodeId: number, x: number, y: number, ref: string): Promise<void> {
		try {
			const hit = await page.send<{ backendNodeId?: number }>("DOM.getNodeForLocation", { x: Math.round(x), y: Math.round(y), includeUserAgentShadowDOM: false });
			if (!hit.backendNodeId || hit.backendNodeId === backendNodeId) return;
			const { object } = await page.send<{ object: { objectId: string } }>("DOM.resolveNode", { backendNodeId });
			const { object: top } = await page.send<{ object: { objectId: string } }>("DOM.resolveNode", { backendNodeId: hit.backendNodeId });
			const { result } = await page.send<{ result: { value?: string } }>("Runtime.callFunctionOn", {
				objectId: object.objectId,
				functionDeclaration: "function(top){ if (this === top || this.contains(top) || top.contains(this)) return ''; const t = top.closest('[role],button,a,dialog,[aria-label]') || top; return (t.getAttribute('aria-label') || t.textContent || t.tagName).trim().replace(/\\s+/g,' ').slice(0,50) + ' <' + t.tagName.toLowerCase() + '>'; }",
				arguments: [{ objectId: top.objectId }],
				returnByValue: true,
			});
			if (result.value) throw new Error(`${ref} è coperto da «${result.value}»: chiudilo o scorri, poi riprova.`);
		} catch (error) {
			if (/è coperto da/.test((error as Error).message)) throw error;
			// No hit test on this embedder: click anyway.
		}
	}

	private async perform(selectorOrRef: string, kind: ActKind, text?: string): Promise<string> {
		const page = await this.ensure();
		const ref = await this.resolveSelector(selectorOrRef);
		const backendNodeId = this.refs.backendId(ref);
		if (backendNodeId === undefined) throw new Error(`Riferimento ${ref} sconosciuto: rileggi la pagina con snapshot.`);
		const before = this.url;
		const name = nameOf(this.last, ref);
		await this.show(backendNodeId, `◆ ${kind}${name ? ` «${name.slice(0, 40)}»` : ""}`);
		// A navigation can start any time after the action: noted from here, checked once the page is quiet.
		let navigating = false;
		const offs = [page.on("Page.frameStartedLoading", () => (navigating = true)), page.on("Page.frameStartedNavigating", () => (navigating = true)), page.on("Page.frameNavigated", (event) => event.frame?.parentId || (navigating = true))];
		if (kind === "click" || kind === "hover") {
			await page.send("DOM.scrollIntoViewIfNeeded", { backendNodeId }).catch(() => undefined);
			const { quads } = await page.send<{ quads: number[][] }>("DOM.getContentQuads", { backendNodeId });
			if (!quads?.length) throw new Error(`${ref} non è visibile (nessuna area cliccabile).`);
			const q = quads[0];
			const x = (q[0] + q[2] + q[4] + q[6]) / 4;
			const y = (q[1] + q[3] + q[5] + q[7]) / 4;
			if (kind === "click") await this.assertReachable(page, backendNodeId, x, y, ref);
			await page.send("Input.dispatchMouseEvent", { type: "mouseMoved", x, y });
			if (kind === "click") {
				await page.send("Input.dispatchMouseEvent", { type: "mousePressed", x, y, button: "left", clickCount: 1 });
				// terminal-browser may drop the socket when a click navigates: not a failure, ensure() reconnects.
				await page.send("Input.dispatchMouseEvent", { type: "mouseReleased", x, y, button: "left", clickCount: 1 }).catch((error: Error) => {
					if (!page.closed) throw error;
				});
			}
		} else if (kind === "type") {
			const { object } = await page.send<{ object: { objectId: string } }>("DOM.resolveNode", { backendNodeId });
			await page.send("DOM.focus", { backendNodeId });
			// Replace what is there (a field is filled, not appended to).
			await page.send("Runtime.callFunctionOn", { objectId: object.objectId, functionDeclaration: "function(){ if (this.select) this.select(); else if (this.isContentEditable) document.execCommand('selectAll'); }" });
			await page.send("Input.insertText", { text: text ?? "" });
		} else if (kind === "select") {
			const { object } = await page.send<{ object: { objectId: string } }>("DOM.resolveNode", { backendNodeId });
			const { result } = await page.send<{ result: { value?: boolean } }>("Runtime.callFunctionOn", {
				objectId: object.objectId,
				functionDeclaration: "function(choice){ const option = [...(this.options||[])].find(o => o.value === choice || o.textContent.trim() === choice); if (!option) return false; this.value = option.value; this.dispatchEvent(new Event('input', {bubbles:true})); this.dispatchEvent(new Event('change', {bubbles:true})); return true; }",
				arguments: [{ value: text ?? "" }],
				returnByValue: true,
			});
			if (!result.value) throw new Error(`Opzione "${text}" non trovata in ${ref}.`);
		} else if (kind === "press") {
			const key = KEYS[text ?? ""];
			if (!key) throw new Error(`Tasto non supportato: ${text}. Usa uno di ${Object.keys(KEYS).join(", ")}.`);
			await page.send("DOM.focus", { backendNodeId }).catch(() => undefined);
			await page.send("Input.dispatchKeyEvent", { type: "keyDown", key: key.key, code: key.code, windowsVirtualKeyCode: key.keyCode, text: key.text });
			await page.send("Input.dispatchKeyEvent", { type: "keyUp", key: key.key, code: key.code, windowsVirtualKeyCode: key.keyCode });
		}
		// Let the page react: wait on a condition (the DOM goes quiet; a navigation loads), not a fixed pause.
		try {
			if (page.closed) {
				// The socket dropped on navigation: reconnect to the (new) page and let it load.
				this.page = undefined;
				await this.reconnect();
				await this.loaded(await this.ensure(), 15_000);
			} else {
				await this.quiet(page);
				if (navigating || page.closed) {
					if (page.closed) {
						this.page = undefined;
						await this.reconnect();
					}
					await this.loaded(await this.ensure(), 15_000);
				}
			}
		} finally {
			for (const off of offs) off();
		}
		this.url = await this.location();
		if (this.url !== before) {
			this.refs.reset();
			this.last = await this.readTree();
			return `${this.header()} (nuova pagina)\n${this.last}`;
		}
		const now = await this.readTree();
		const diff = diffSnapshot(this.last, now);
		this.last = now;
		return `${this.header()}\n${diff}`;
	}

	/**
	 * The element Pi is about to act on, lit up for a moment so whoever watches the window sees it (cyan, Neon Night).
	 * Only with a visible window; PI_BROWSER_SHOW=0 turns it off. Never fails the action.
	 */
	private async show(backendNodeId: number, label = ""): Promise<void> {
		if (process.env.PI_BROWSER_HEADLESS === "1" || process.env.PI_BROWSER_SHOW === "0") return;
		const page = this.page!;
		try {
			await page.send("DOM.scrollIntoViewIfNeeded", { backendNodeId }).catch(() => undefined);
			await page.send("Overlay.enable");
			await page.send("Overlay.highlightNode", {
				backendNodeId,
				highlightConfig: { contentColor: { r: 46, g: 230, b: 255, a: 0.22 }, borderColor: { r: 46, g: 230, b: 255, a: 0.95 }, paddingColor: { r: 255, g: 63, b: 216, a: 0.12 }, showInfo: false },
			});
			const ms = Number(process.env.PI_BROWSER_SHOW_MS ?? 450);
			// What Pi is doing, written above the element ("◆ click «Aggiungi»"). aria-hidden and in a shadow root: it is
			// not in the accessibility tree Pi reads, nor in the page's styles; it goes away by itself.
			if (label) {
				const { object } = await page.send<{ object: { objectId: string } }>("DOM.resolveNode", { backendNodeId });
				await page.send("Runtime.callFunctionOn", { objectId: object.objectId, arguments: [{ value: label }, { value: ms + 700 }], functionDeclaration: SHOW_LABEL });
			}
			// Not awaited: the action goes on at once (a pause here cost ~450 ms per step); the highlight hides itself.
			const hide = setTimeout(() => void page.send("Overlay.hideHighlight").catch(() => undefined), ms);
			hide.unref?.();
		} catch {
			// No overlay domain (some embedders): act anyway.
		}
	}

	/** Page size in CSS pixels, to turn a position on the live view (0..1) into a point on the page. */
	private async viewport(page: CdpPage): Promise<{ width: number; height: number }> {
		const { result } = await page.sendUser<{ result: { value?: { width: number; height: number } } }>("Runtime.evaluate", { expression: "({width: innerWidth, height: innerHeight})", returnByValue: true });
		return result.value ?? { width: 1100, height: 900 };
	}

	/** A click at a position of the live view (fractions of the frame, 0..1). */
	async clickAt(fx: number, fy: number): Promise<void> {
		const page = await this.ensure();
		const size = await this.viewport(page);
		const x = Math.round(Math.min(1, Math.max(0, fx)) * size.width);
		const y = Math.round(Math.min(1, Math.max(0, fy)) * size.height);
		await page.sendUser("Input.dispatchMouseEvent", { type: "mouseMoved", x, y });
		await page.sendUser("Input.dispatchMouseEvent", { type: "mousePressed", x, y, button: "left", clickCount: 1 });
		await page.sendUser("Input.dispatchMouseEvent", { type: "mouseReleased", x, y, button: "left", clickCount: 1 }).catch(() => undefined);
	}

	/** Wheel over a position of the live view; positive deltaY scrolls down. */
	async wheelAt(fx: number, fy: number, deltaY: number): Promise<void> {
		const page = await this.ensure();
		const size = await this.viewport(page);
		await page.sendUser("Input.dispatchMouseEvent", { type: "mouseWheel", x: Math.round(fx * size.width), y: Math.round(fy * size.height), deltaX: 0, deltaY });
	}

	/** Keys typed by the user on the live view: raw terminal input (text, Enter, Backspace, Tab, arrows). */
	async typeRaw(data: string): Promise<void> {
		const page = await this.ensure();
		const named: Record<string, string> = { "\r": "Enter", "\t": "Tab", "\x7f": "Backspace", "\x1b[A": "ArrowUp", "\x1b[B": "ArrowDown", "\x1b[C": "ArrowRight", "\x1b[D": "ArrowLeft", "\x1b[5~": "PageUp", "\x1b[6~": "PageDown" };
		const key = KEYS[named[data] ?? ""];
		if (key) {
			await page.sendUser("Input.dispatchKeyEvent", { type: "keyDown", key: key.key, code: key.code, windowsVirtualKeyCode: key.keyCode, text: key.text });
			await page.sendUser("Input.dispatchKeyEvent", { type: "keyUp", key: key.key, code: key.code, windowsVirtualKeyCode: key.keyCode });
		} else if (data.length > 0 && !data.startsWith("\x1b") && data >= " ") await page.sendUser("Input.insertText", { text: data });
	}

	async evaluate(expression: string, signal?: AbortSignal): Promise<string> {
		return this.scoped(signal, () => this.evaluatePage(expression));
	}

	private async evaluatePage(expression: string): Promise<string> {
		const page = await this.ensure();
		const { result, exceptionDetails } = await page.send<{ result: { value?: unknown; description?: string; type: string }; exceptionDetails?: { text: string; exception?: { description?: string } } }>("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true, timeout: 10_000 });
		if (exceptionDetails) return `errore: ${exceptionDetails.exception?.description ?? exceptionDetails.text}`;
		const value = result.value === undefined ? (result.description ?? result.type) : typeof result.value === "string" ? result.value : JSON.stringify(result.value, null, 1);
		return clip(String(value), 4000);
	}

	async screenshot(ref?: string, signal?: AbortSignal): Promise<{ path: string; base64: string }> {
		return this.scoped(signal, () => this.capture(ref));
	}

	private async capture(ref?: string): Promise<{ path: string; base64: string }> {
		const page = await this.ensure();
		let clipArea: object | undefined;
		if (ref) {
			const backendNodeId = this.refs.backendId(ref);
			if (backendNodeId === undefined) throw new Error(`Riferimento ${ref} sconosciuto.`);
			await page.send("DOM.scrollIntoViewIfNeeded", { backendNodeId }).catch(() => undefined);
			const { model } = await page.send<{ model: { border: number[]; width: number; height: number } }>("DOM.getBoxModel", { backendNodeId });
			clipArea = { x: model.border[0], y: model.border[1], width: model.width, height: model.height, scale: 1 };
		}
		const { data } = await page.send<{ data: string }>("Page.captureScreenshot", { format: "png", ...(clipArea ? { clip: clipArea } : {}) });
		mkdirSync(this.shotsDir, { recursive: true });
		const path = join(this.shotsDir, `${new Date().toISOString().replace(/[:.]/g, "-")}.png`);
		writeFileSync(path, Buffer.from(data, "base64"));
		return { path, base64: data };
	}

	logs(): string {
		const lines = this.logLines.splice(0);
		return lines.length ? lines.join("\n") : "(nessun errore in console o in rete dall'ultima lettura)";
	}

	close(): void {
		this.page?.close();
		if (this.chrome && !this.chrome.attached) this.chrome.process?.kill();
		this.page = undefined;
		this.chrome = undefined;
	}
}

/** Runs on the element: a small cyan label just above it, gone after `ms`. */
const SHOW_LABEL = `function (label, ms) {
	const r = this.getBoundingClientRect();
	const host = document.createElement("div");
	host.setAttribute("aria-hidden", "true");
	host.style.cssText = "position:fixed;z-index:2147483647;pointer-events:none;left:" + Math.max(4, r.left) + "px;top:" + Math.max(4, r.top - 26) + "px";
	const tag = host.attachShadow({ mode: "closed" }).appendChild(document.createElement("span"));
	tag.textContent = label;
	tag.style.cssText = "display:block;padding:3px 7px;border:1px solid #2ee6ff;background:#0c0c0f;color:#2ee6ff;font:11px/1.3 'JetBrains Mono',ui-monospace,monospace;white-space:nowrap";
	document.documentElement.appendChild(host);
	setTimeout(() => host.remove(), ms);
}`;
