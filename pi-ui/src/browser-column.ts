/**
 * The page Pi drives, as a real column of Pi's layout (between the chat and the session panel): the chat gets narrower,
 * nothing is covered. The browser extension talks to it through a shared object on a global symbol (the two packages
 * do not import each other); when no column is available (no fullscreen layout, terminal too narrow) it falls back to
 * its own overlay.
 */
import { allocateImageId, getCapabilities, Image, type Component, type TuiMouseEvent, type TuiMouseEventResult } from "@earendil-works/pi-tui";

export const BROWSER_COLUMN: unique symbol = Symbol.for("pi-claude/browser-column") as never;
/** Narrower than this the chat would be squeezed: no column. */
export const BROWSER_MIN_COLUMNS = 150;

export interface BrowserColumnApi {
	/** Can a column be shown now (layout root in place, wide enough, terminal draws images)? */
	available(): boolean;
	open(): void;
	close(): void;
	setFrame(png: string): void;
	setTitle(title: string): void;
	/** What the user does on the column: clicks, wheel and keys, as positions in the frame (0..1) or raw input. */
	onInput(handler: ((input: BrowserInput) => void) | undefined): void;
	/** What Pi is doing with the page (BrowserLive): shown in the title line, which then works as a stop / resume button. */
	setState(state: BrowserState | undefined, label?: string): void;
	/** The same button from the keyboard (shortcut): stop Pi, or give it the page back. */
	toggleStop(): void;
}

export type BrowserState = "idle" | "acting" | "waiting" | "stopped";

export type BrowserInput = { type: "click"; fx: number; fy: number } | { type: "wheel"; fx: number; fy: number; deltaY: number } | { type: "key"; data: string } | { type: "stop" } | { type: "resume" } | { type: "release" };

/** The part of the renderer the column needs to hand the keyboard back. */
export interface FocusHost {
	getFocusedComponent(): Component | null;
	setFocus(component: Component | null): void;
}

const plain = { fallbackColor: (text: string) => text };

export class BrowserColumn implements Component {
	active = false;
	private frame?: string;
	private image?: Image;
	private title = "";
	private state?: BrowserState;
	private label = "";
	private readonly imageId = allocateImageId();
	private readonly redraw: () => void;

	handler?: (input: BrowserInput) => void;
	/** True while the keys go to the page (after a click on it); Esc gives them back. */
	focused = false;
	private rows = 0;
	private previous: Component | null = null;
	private readonly host: () => FocusHost | undefined;

	constructor(redraw: () => void, host: () => FocusHost | undefined = () => undefined) {
		this.redraw = redraw;
		this.host = host;
	}

	/** Position inside the picture (the first line is the title), as fractions of it; undefined outside. */
	private point(event: TuiMouseEvent): { fx: number; fy: number } | undefined {
		const picture = this.rows;
		if (picture <= 0 || event.y < 1) return undefined;
		const fx = event.x / Math.max(1, event.width - 2);
		const fy = (event.y - 1 + 0.5) / picture;
		return fx > 1 || fy > 1 ? undefined : { fx, fy };
	}

	/** The title line is a button once Pi reports its state: stop while Pi may act, resume when it is stopped or the user has the page. */
	toggleStop(): void {
		if (!this.state) return;
		this.handler?.({ type: this.state === "idle" || this.state === "acting" ? "stop" : "resume" });
	}

	handleMouse(event: TuiMouseEvent): TuiMouseEventResult | undefined {
		if (event.y === 0 && this.state && this.handler) {
			if (event.type === "click" && event.button === "left") this.toggleStop();
			return { handled: true, render: false };
		}
		const at = this.point(event);
		if (!at || !this.handler) return undefined;
		if (event.type === "wheel") {
			this.handler({ type: "wheel", ...at, deltaY: (event.wheelDelta ?? 1) * 60 });
			return { handled: true, render: false };
		}
		if (event.type !== "click" || event.button !== "left") return { handled: true, render: false };
		const host = this.host();
		const current = host?.getFocusedComponent() ?? null;
		if (current !== this) this.previous = current;
		this.handler({ type: "click", ...at });
		return { handled: true, focus: true };
	}

	handleInput(data: string): void {
		if (data === "\x1b") {
			this.host()?.setFocus(this.previous);
			// The page goes back to Pi (a stop stays a stop: only the button resumes it).
			if (this.state === "waiting") this.handler?.({ type: "release" });
			return;
		}
		this.handler?.({ type: "key", data });
	}

	/** Width of the column for a terminal: about 40% of it. */
	static widthFor(termWidth: number): number {
		return Math.max(40, Math.min(90, Math.floor(termWidth * 0.4)));
	}

	setFrame(png: string): void {
		this.frame = png;
		this.image = undefined;
		this.redraw();
	}

	setState(state: BrowserState | undefined, label = ""): void {
		if (state === this.state && label === this.label) return;
		this.state = state;
		this.label = label;
		this.redraw();
	}

	setTitle(title: string): void {
		this.title = title;
		this.redraw();
	}

	/** The state as a button, in Neon Night colours: cyan acting, yellow user's turn, red stopped, dim idle. */
	private stateText(): string {
		switch (this.state) {
			case "acting":
				return `\x1b[36m ◆ Pi agisce${this.label ? `: ${this.label.slice(0, 40)}` : ""} · clic qui per fermare\x1b[0m\x1b[2m ·\x1b[0m`;
			case "waiting":
				return "\x1b[33m ● Hai tu la pagina · Esc o clic qui per ridarla a Pi\x1b[0m\x1b[2m ·\x1b[0m";
			case "stopped":
				return "\x1b[31m ■ Fermato · clic qui per riprendere\x1b[0m\x1b[2m ·\x1b[0m";
			default:
				return "\x1b[2m ○ Pi è fermo · clic qui per fermarlo ·\x1b[0m";
		}
	}

	invalidate(): void {
		this.image = undefined;
	}

	render(width: number): string[] {
		const note = this.focused ? " · scrivi nella pagina, Esc per tornare a Pi" : "";
		const head = `${this.state ? this.stateText() : ""}\x1b[2m ${this.title || "browser"}${note}\x1b[0m`.slice(0, 500);
		if (!this.frame) return [head, "\x1b[2m (in attesa della pagina…)\x1b[0m"];
		this.image ??= new Image(this.frame, "image/png", plain, { maxWidthCells: Math.max(10, width - 2), imageId: this.imageId });
		const picture = this.image.render(width);
		this.rows = picture.length;
		return [head, ...picture];
	}
}

export const canDrawImages = (): boolean => Boolean(getCapabilities().images);

export function shared(): BrowserColumnApi | undefined {
	return (globalThis as unknown as Record<symbol, BrowserColumnApi | undefined>)[BROWSER_COLUMN];
}
export function publish(api: BrowserColumnApi | undefined): void {
	(globalThis as unknown as Record<symbol, BrowserColumnApi | undefined>)[BROWSER_COLUMN] = api;
}
