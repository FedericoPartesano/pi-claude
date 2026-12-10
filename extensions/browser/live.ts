/**
 * BrowserLive: what the user sees and can do while Pi drives the browser (intents/2026-12-09-browser-live-nucleo.md).
 *
 * One small state machine, no timers and no I/O (zero cost when the browser is never used):
 *   idle      Pi is not acting; the next action may start
 *   acting    Pi is running a step (open, click, …); `label` says which
 *   waiting   the user took over the page; Pi's actions are refused until `resume`
 *   stopped   the user pressed stop; the running step was aborted and new ones are refused until `resume`
 *
 * Commands: stop, takeOver, resume. The tool asks `begin(label, outer)` before each step and gets a signal that
 * aborts on stop (or when the outer `_signal` of Pi aborts). The host (pi-ui column, Pi Desk, …) finds the shared
 * object through a global symbol: the packages do not import each other.
 */
export type LiveState = "idle" | "acting" | "waiting" | "stopped";

export interface LiveSnapshot {
	state: LiveState;
	/** The step Pi is running (while acting) or was running when stopped. */
	label: string;
}

/** What the host sees and calls. */
export interface BrowserLiveApi {
	readonly state: LiveState;
	readonly label: string;
	stop(): void;
	takeOver(): void;
	resume(): void;
	subscribe(listener: (snapshot: LiveSnapshot) => void): () => void;
}

export const BROWSER_LIVE: unique symbol = Symbol.for("pi-claude/browser-live") as never;

/** Thrown (and caught by the tool) when a step cannot start or was cut short. */
export class LiveRefusal extends Error {
	readonly reason: "waiting" | "stopped" | "aborted";
	constructor(reason: "waiting" | "stopped" | "aborted", message: string) {
		super(message);
		this.reason = reason;
	}
}

export interface LiveStep {
	/** Aborts on stop or when the outer signal aborts. */
	readonly signal: AbortSignal;
	/** The step is over (idempotent). Keeps `stopped`/`waiting` if the user got there meanwhile. */
	end(): void;
}

export class BrowserLive implements BrowserLiveApi {
	state: LiveState = "idle";
	label = "";
	private controller?: AbortController;
	private readonly listeners = new Set<(snapshot: LiveSnapshot) => void>();

	private set(state: LiveState, label = this.label): void {
		if (state === this.state && label === this.label) return;
		this.state = state;
		this.label = label;
		const snapshot = { state, label };
		for (const listener of this.listeners) listener(snapshot);
	}

	subscribe(listener: (snapshot: LiveSnapshot) => void): () => void {
		this.listeners.add(listener);
		return () => this.listeners.delete(listener);
	}

	/** A step starts. Refused (LiveRefusal) while the user has the page or after a stop. */
	begin(label: string, outer?: AbortSignal): LiveStep {
		if (this.state === "waiting") throw new LiveRefusal("waiting", "L'utente ha preso il controllo della pagina: aspetta che lo restituisca (resume) prima di agire.");
		if (this.state === "stopped") throw new LiveRefusal("stopped", "L'utente ha fermato il browser: non agire finché non riprende (resume).");
		if (outer?.aborted) throw new LiveRefusal("aborted", "Azione annullata.");
		const controller = new AbortController();
		this.controller = controller;
		const onOuter = () => controller.abort(outer?.reason);
		outer?.addEventListener("abort", onOuter, { once: true });
		this.set("acting", label);
		return {
			signal: controller.signal,
			end: () => {
				outer?.removeEventListener("abort", onOuter);
				if (this.controller !== controller) return;
				this.controller = undefined;
				if (this.state === "acting") this.set("idle", "");
			},
		};
	}

	/** Stops the running step (if any) and refuses new ones until resume. */
	stop(): void {
		this.controller?.abort(new LiveRefusal("stopped", "Fermato dall'utente."));
		this.controller = undefined;
		this.set("stopped");
	}

	/** The user drives the page: Pi's steps wait (are refused) until resume. A running step is aborted. */
	takeOver(): void {
		if (this.state === "waiting") return;
		this.controller?.abort(new LiveRefusal("waiting", "L'utente ha preso il controllo della pagina."));
		this.controller = undefined;
		this.set("waiting");
	}

	/** Gives the page back to Pi (after take-over or stop). */
	resume(): void {
		if (this.state === "waiting" || this.state === "stopped") this.set("idle", "");
	}

	snapshot(): LiveSnapshot {
		return { state: this.state, label: this.label };
	}
}

export function sharedLive(): BrowserLiveApi | undefined {
	return (globalThis as unknown as Record<symbol, BrowserLiveApi | undefined>)[BROWSER_LIVE];
}

export function publishLive(api: BrowserLiveApi | undefined): void {
	(globalThis as unknown as Record<symbol, BrowserLiveApi | undefined>)[BROWSER_LIVE] = api;
}

/** Rejects with the abort reason as soon as the signal aborts; otherwise settles like the promise. */
export function abortable<T>(promise: Promise<T>, signal: AbortSignal | undefined): Promise<T> {
	if (!signal) return promise;
	return new Promise<T>((resolve, reject) => {
		const fail = () => reject(signal.reason instanceof Error ? signal.reason : new LiveRefusal("aborted", "Azione annullata."));
		if (signal.aborted) return fail();
		signal.addEventListener("abort", fail, { once: true });
		promise.then(
			(value) => (signal.removeEventListener("abort", fail), resolve(value)),
			(error) => (signal.removeEventListener("abort", fail), reject(error)),
		);
	});
}
