/**
 * Browser column for the rpc chat (prototype/rpc-chat/chat.mjs): the host draws it, this file feeds it.
 *
 * Extension → chat: one `setStatus("browser-live", json)` per change. The PNG is not in the message: it goes to a
 * file (written aside and renamed, so the chat never reads half a frame) and the status carries its path.
 * Chat → extension: the hidden command `/browser-live <verb> …`, parsed by `parseLiveCommand`.
 * Nothing runs until the view is opened: no timer, no file, no status.
 */
import { mkdirSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

export const LIVE_STATUS_KEY = "browser-live";

export const OPEN_STATUS_KEY = "browser-open";

/** Extension → chat: "open terminal-browser in your column". A new value each time, so repeated requests are all delivered. */
export function requestTerminalBrowser(ui: { setStatus(key: string, text: string | undefined): void }): void {
	ui.setStatus(OPEN_STATUS_KEY, String(Date.now()));
	ui.setStatus(OPEN_STATUS_KEY, undefined);
}

export type LiveInput = { type: "click"; fx: number; fy: number } | { type: "wheel"; fx: number; fy: number; deltaY: number } | { type: "key"; data: string } | { type: "stop" } | { type: "resume" } | { type: "release" } | { type: "takeover" };

export interface RpcColumn {
	open(): void;
	close(): void;
	setFrame(png: string): void;
	setTitle(title: string): void;
	setState(state: string | undefined, label?: string): void;
	onInput(handler: ((input: LiveInput) => void) | undefined): void;
	/** Called by the `/browser-live` command. */
	input(input: LiveInput): void;
}

const unit = (text: string | undefined): number | undefined => {
	const value = Number(text);
	return Number.isFinite(value) ? Math.min(1, Math.max(0, value)) : undefined;
};

/** `click 0.5 0.25`, `wheel 0.5 0.5 120`, `key <base64>`, `stop`, `resume`, `release`; anything else is ignored. */
export function parseLiveCommand(args: string): LiveInput | undefined {
	const [verb, a, b, c] = args.trim().split(/\s+/);
	if (verb === "stop" || verb === "resume" || verb === "release" || verb === "takeover") return { type: verb };
	if (verb === "key" && a) {
		const data = Buffer.from(a, "base64").toString("utf8");
		return data ? { type: "key", data } : undefined;
	}
	const fx = unit(a);
	const fy = unit(b);
	if (fx === undefined || fy === undefined) return undefined;
	if (verb === "click") return { type: "click", fx, fy };
	const deltaY = Number(c);
	if (verb === "wheel" && Number.isFinite(deltaY)) return { type: "wheel", fx, fy, deltaY };
	return undefined;
}

export interface RpcColumnOptions {
	ui: { setStatus(key: string, text: string | undefined): void };
	/** Where frames go (default: a private folder under the temp dir). */
	dir?: string;
	/** Minimum gap between two frames sent to the chat, in ms. */
	minGapMs?: number;
	now?: () => number;
}

export function createRpcColumn(options: RpcColumnOptions): RpcColumn {
	const { ui } = options;
	const gap = options.minGapMs ?? 90;
	const now = options.now ?? Date.now;
	const dir = options.dir ?? join(tmpdir(), `pi-browser-live-${process.pid}`);
	let handler: ((input: LiveInput) => void) | undefined;
	let opened = false;
	let seq = 0;
	let lastSent = 0;
	let pending: string | undefined;
	let timer: ReturnType<typeof setTimeout> | undefined;
	const info: { s?: string; l: string; t: string; f?: string; n: number } = { l: "", t: "", n: 0 };

	const publish = () => {
		if (opened) ui.setStatus(LIVE_STATUS_KEY, JSON.stringify(info));
	};
	const flush = () => {
		timer = undefined;
		if (!opened || pending === undefined) return;
		const png = pending;
		pending = undefined;
		lastSent = now();
		mkdirSync(dir, { recursive: true });
		const target = join(dir, "frame.png");
		const aside = join(dir, `frame.${++seq}.tmp`);
		writeFileSync(aside, Buffer.from(png, "base64"));
		renameSync(aside, target);
		info.f = target;
		info.n = seq;
		publish();
	};

	return {
		open() {
			opened = true;
			publish();
		},
		close() {
			opened = false;
			pending = undefined;
			if (timer) clearTimeout(timer);
			timer = undefined;
			handler = undefined;
			ui.setStatus(LIVE_STATUS_KEY, undefined);
			rmSync(dir, { recursive: true, force: true });
		},
		setFrame(png) {
			if (!opened) return;
			pending = png;
			const wait = lastSent + gap - now();
			if (wait <= 0) return flush();
			// Latest frame wins: one trailing flush, so the page never stays stale after the last change.
			timer ??= setTimeout(flush, wait);
			timer.unref?.();
		},
		setTitle(title) {
			info.t = title.slice(0, 200);
			publish();
		},
		setState(state, label = "") {
			if (state === info.s && label === info.l) return;
			info.s = state;
			info.l = label;
			publish();
		},
		onInput(next) {
			handler = next;
		},
		input(input) {
			handler?.(input);
		},
	};
}
