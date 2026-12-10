/**
 * A minimal Chrome DevTools Protocol client over Node's built-in WebSocket (no Playwright, no Puppeteer): commands with
 * ids and replies, events by method, one page target. Enough to navigate, read the accessibility tree, act and capture.
 */
export class CdpPage {
	private socket: WebSocket;
	private nextId = 1;
	private pending = new Map<number, { resolve: (value: any) => void; reject: (error: Error) => void }>();
	private listeners = new Map<string, Set<(params: any) => void>>();
	closed = false;
	/** The step being driven: when it aborts, the commands sent for it fail at once and its waits end. */
	signal?: AbortSignal;

	private constructor(socket: WebSocket) {
		this.socket = socket;
		socket.addEventListener("message", (event) => {
			const message = JSON.parse(String(event.data));
			if (message.id !== undefined) {
				const waiter = this.pending.get(message.id);
				this.pending.delete(message.id);
				if (message.error) waiter?.reject(new Error(message.error.message));
				else waiter?.resolve(message.result);
			} else if (message.method) for (const listener of this.listeners.get(message.method) ?? []) listener(message.params);
		});
		socket.addEventListener("close", () => {
			this.closed = true;
			for (const waiter of this.pending.values()) waiter.reject(new Error("connessione a Chrome chiusa"));
			this.pending.clear();
		});
	}

	static async connect(webSocketUrl: string, timeoutMs = 5000): Promise<CdpPage> {
		const socket = new WebSocket(webSocketUrl);
		await new Promise<void>((resolve, reject) => {
			const timer = setTimeout(() => reject(new Error("Chrome non risponde")), timeoutMs);
			socket.addEventListener("open", () => (clearTimeout(timer), resolve()), { once: true });
			socket.addEventListener("error", () => (clearTimeout(timer), reject(new Error("connessione a Chrome non riuscita"))), { once: true });
		});
		return new CdpPage(socket);
	}

	send<T = any>(method: string, params: object = {}, timeoutMs = 30_000): Promise<T> {
		return this.request<T>(method, params, timeoutMs, this.signal);
	}

	/** A command that does not belong to Pi's step (what the user does on the live view): a stop does not cut it. */
	sendUser<T = any>(method: string, params: object = {}, timeoutMs = 30_000): Promise<T> {
		return this.request<T>(method, params, timeoutMs, undefined);
	}

	private request<T>(method: string, params: object, timeoutMs: number, signal: AbortSignal | undefined): Promise<T> {
		if (this.closed) return Promise.reject(new Error("connessione a Chrome chiusa"));
		if (signal?.aborted) return Promise.reject(abortReason(signal));
		const id = this.nextId++;
		return new Promise<T>((resolve, reject) => {
			const onAbort = () => (this.pending.delete(id), clearTimeout(timer), reject(abortReason(signal!)));
			const timer = setTimeout(() => {
				this.pending.delete(id);
				signal?.removeEventListener("abort", onAbort);
				reject(new Error(`${method}: Chrome non ha risposto in ${Math.round(timeoutMs / 1000)}s`));
			}, timeoutMs);
			signal?.addEventListener("abort", onAbort, { once: true });
			this.pending.set(id, {
				resolve: (value) => (clearTimeout(timer), signal?.removeEventListener("abort", onAbort), resolve(value)),
				reject: (error) => (clearTimeout(timer), signal?.removeEventListener("abort", onAbort), reject(error)),
			});
			this.socket.send(JSON.stringify({ id, method, params }));
		});
	}

	on(method: string, listener: (params: any) => void): () => void {
		const set = this.listeners.get(method) ?? new Set();
		set.add(listener);
		this.listeners.set(method, set);
		return () => set.delete(listener);
	}

	/** Resolves on the next event of this kind (or after timeoutMs, or when the step aborts, with undefined). */
	once(method: string, timeoutMs: number): Promise<any> {
		return new Promise((resolve) => {
			const signal = this.signal;
			const finish = (value: unknown) => (clearTimeout(timer), off(), signal?.removeEventListener("abort", onAbort), resolve(value));
			const onAbort = () => finish(undefined);
			const timer = setTimeout(() => finish(undefined), timeoutMs);
			const off = this.on(method, (params) => finish(params));
			if (signal?.aborted) return finish(undefined);
			signal?.addEventListener("abort", onAbort, { once: true });
		});
	}

	close(): void {
		this.socket.close();
	}
}

/** The error a command fails with when its step was aborted: the reason (a LiveRefusal for stop/take-over), else a plain one. */
export function abortReason(signal: AbortSignal): Error {
	return signal.reason instanceof Error ? signal.reason : new Error("Azione annullata.");
}

/** A wait that ends early (resolving false) when the step aborts; true when the time passed. */
export function sleep(ms: number, signal?: AbortSignal): Promise<boolean> {
	return new Promise((resolve) => {
		if (signal?.aborted) return resolve(false);
		const onAbort = () => (clearTimeout(timer), resolve(false));
		const timer = setTimeout(() => (signal?.removeEventListener("abort", onAbort), resolve(true)), ms);
		signal?.addEventListener("abort", onAbort, { once: true });
	});
}

/**
 * The first page target of a Chrome debugging endpoint (http://127.0.0.1:<port>), created if there is none. Targets
 * whose URL contains one of PI_BROWSER_SKIP (comma-separated) are never driven: in Pi Desk, the chat page itself.
 * targetId: a tab to prefer (terminal-browser: the active one).
 */
export async function pageTarget(endpoint: string, skip = (process.env.PI_BROWSER_SKIP ?? "").split(",").filter(Boolean), targetId?: string): Promise<{ webSocketDebuggerUrl: string; url: string }> {
	// PI_BROWSER_WAIT (ms): the host creates the page lazily (Pi Desk); wait for it rather than open another window.
	const deadline = Date.now() + Number(process.env.PI_BROWSER_WAIT ?? 0);
	for (;;) {
		const list = (await (await fetch(`${endpoint}/json/list`)).json()) as { id?: string; type: string; url: string; webSocketDebuggerUrl: string }[];
		const page = list.find((target) => targetId && target.id === targetId && target.type === "page") ?? list.find((target) => target.type === "page" && !target.url.startsWith("devtools://") && !skip.some((part) => target.url.includes(part)));
		if (page) return page;
		if (Date.now() >= deadline) break;
		await new Promise((resolve) => setTimeout(resolve, 150));
	}
	return (await (await fetch(`${endpoint}/json/new?about:blank`, { method: "PUT" })).json()) as { webSocketDebuggerUrl: string; url: string };
}
