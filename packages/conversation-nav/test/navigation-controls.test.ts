import assert from "node:assert/strict";
import test from "node:test";
import { chordOf, displayChord, matchesChord, validChord } from "../keybindings.ts";
import { scrollEdges } from "../scroll-model.ts";

const key = (value: string, extra = {}) => ({
	key: value,
	ctrlKey: false,
	altKey: false,
	shiftKey: false,
	metaKey: false,
	...extra,
});

test("recorded shortcut matches exact modifiers, including customized search", () => {
	const event = key("F", { ctrlKey: true, shiftKey: true, code: "KeyF" });
	assert.equal(chordOf(event), "ctrl+shift+f");
	assert.equal(matchesChord("ctrl+shift+f", event), true);
	assert.equal(matchesChord("ctrl+f", event), false);
	assert.equal(displayChord("ctrl+shift+f"), "Ctrl + Shift + F");
	assert.equal(chordOf(key("Control", { ctrlKey: true })), undefined);
});
test("plain typing cannot accidentally become an editing shortcut", () => {
	assert.equal(validChord(key("a")), false);
	assert.equal(validChord(key("A", { shiftKey: true })), false);
	assert.equal(validChord(key("a", { altKey: true })), true);
	assert.equal(validChord(key("F7")), true);
	assert.equal(matchesChord("ctrl+s", key("s", { metaKey: true })), false);
});
test("physical letter codes keep Alt shortcuts stable across keyboard layouts", () => {
	assert.equal(chordOf(key("ß", { altKey: true, code: "KeyS" })), "alt+s");
});
test("normal scroll boundaries hide each corresponding control", () => {
	const metrics = { scrollHeight: 2000, clientHeight: 500, reversed: false };
	assert.deepEqual(scrollEdges({ ...metrics, scrollTop: 0 }), {
		topTarget: 0,
		bottomTarget: 1500,
		atTop: true,
		atBottom: false,
	});
	assert.equal(scrollEdges({ ...metrics, scrollTop: 700 }).atTop, false);
	assert.equal(scrollEdges({ ...metrics, scrollTop: 700 }).atBottom, false);
	assert.equal(scrollEdges({ ...metrics, scrollTop: 1498 }).atBottom, true);
});
test("reverse-column and rubber-band offsets use the correct logical edges", () => {
	const metrics = { scrollHeight: 2000, clientHeight: 500, reversed: true };
	assert.equal(scrollEdges({ ...metrics, scrollTop: 0 }).atBottom, true);
	assert.equal(scrollEdges({ ...metrics, scrollTop: -1500 }).atTop, true);
	assert.equal(scrollEdges({ ...metrics, scrollTop: -1550 }).atTop, true);
	assert.deepEqual(scrollEdges({ scrollTop: 0, scrollHeight: 400, clientHeight: 500, reversed: false }), {
		topTarget: 0,
		bottomTarget: 0,
		atTop: true,
		atBottom: true,
	});
});
