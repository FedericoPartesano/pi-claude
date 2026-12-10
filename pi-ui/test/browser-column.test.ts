import { test } from "node:test";
import assert from "node:assert/strict";
import { BrowserColumn, type BrowserInput } from "../src/browser-column.ts";

const event = (over: Record<string, unknown>) => ({ type: "click", button: "left", x: 0, y: 1, screenX: 0, screenY: 1, width: 62, height: 30, shift: false, alt: false, ctrl: false, ...over }) as never;

test("a click on the picture becomes a position in the page; the title line and the margin do not", () => {
	const column = new BrowserColumn(() => {});
	const got: BrowserInput[] = [];
	column.handler = (input) => got.push(input);
	(column as unknown as { rows: number }).rows = 20;
	assert.equal(column.handleMouse(event({ y: 0 })), undefined, "title line");
	const result = column.handleMouse(event({ x: 30, y: 11 }));
	assert.equal(result?.focus, true, "a click gives the keys to the page");
	assert.deepEqual(got, [{ type: "click", fx: 0.5, fy: 0.525 }]);
	assert.equal(column.handleMouse(event({ x: 61, y: 5 })), undefined, "right margin");
});

test("wheel scrolls without taking the keys; Esc hands the keyboard back, other keys go to the page", () => {
	let focus: unknown = "unset";
	const before = { name: "editor" };
	const host = { getFocusedComponent: () => before as never, setFocus: (component: unknown) => (focus = component) };
	const column = new BrowserColumn(() => {}, () => host as never);
	const got: BrowserInput[] = [];
	column.handler = (input) => got.push(input);
	(column as unknown as { rows: number }).rows = 10;
	assert.equal(column.handleMouse(event({ type: "wheel", button: "none", x: 10, y: 3, wheelDelta: 2 }))?.focus, undefined);
	assert.deepEqual(got[0], { type: "wheel", fx: 10 / 60, fy: 0.25, deltaY: 120 });
	column.handleMouse(event({ x: 10, y: 3 }));
	column.handleInput("a");
	assert.deepEqual(got.at(-1), { type: "key", data: "a" });
	column.handleInput("\x1b");
	assert.equal(focus, before, "Esc gives the focus back to what had it");
});

test("the title line shows Pi's state and is the stop button (resume when stopped or taken over)", () => {
	const column = new BrowserColumn(() => {});
	const got: BrowserInput[] = [];
	column.handler = (input) => got.push(input);
	const head = () => column.render(60)[0].replace(/\x1b\[[0-9;]*m/g, "");
	assert.equal(column.handleMouse(event({ y: 0 })), undefined, "no state yet: the title is only a title");
	column.setState("acting", "click e3");
	assert.match(head(), /Pi agisce: click e3/);
	assert.equal(column.handleMouse(event({ y: 0 }))?.handled, true);
	column.setState("idle");
	assert.match(head(), /Pi è fermo/);
	column.toggleStop();
	column.setState("stopped");
	assert.match(head(), /Fermato/);
	column.toggleStop();
	column.setState("waiting");
	assert.match(head(), /Hai tu la pagina/);
	column.toggleStop();
	assert.deepEqual(got.map((input) => input.type), ["stop", "stop", "resume", "resume"]);
	column.setState(undefined);
	assert.doesNotMatch(head(), /Pi |Fermato|Hai tu/, "no state: back to the plain title");
});

test("Esc hands the page back to Pi when the user had it; a stop stays a stop", () => {
	const host = { getFocusedComponent: () => null, setFocus: () => {} };
	const column = new BrowserColumn(() => {}, () => host as never);
	const got: BrowserInput[] = [];
	column.handler = (input) => got.push(input);
	column.setState("waiting");
	column.handleInput("\x1b");
	column.setState("stopped");
	column.handleInput("\x1b");
	assert.deepEqual(got, [{ type: "release" }]);
});
