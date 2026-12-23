import assert from "node:assert/strict";
import test from "node:test";
import {
	hasUpload,
	lineRange,
	offsetText,
	previousWordRange,
	restoreDeletionOnce,
	sliceValue,
	valueLength,
} from "../editing-model.ts";
import { makeStash } from "../editing-state.ts";

const caret = (at: number) => ({ start: at, end: at });
test("restoring a deletion consumes it exactly once; another deletion rearms it", () => {
	const buffer = { current: ["hello"] };
	let text = "";
	const insert = (content: readonly unknown[]) => {
		text += content.join("");
		return true;
	};
	assert.equal(restoreDeletionOnce(buffer, insert), true);
	assert.equal(restoreDeletionOnce(buffer, insert), false);
	assert.equal(restoreDeletionOnce(buffer, insert), false);
	assert.equal(text, "hello");
	buffer.current = ["world"];
	assert.equal(restoreDeletionOnce(buffer, insert), true);
	assert.equal(text, "helloworld");
});
test("a failed restore does not discard deleted content", () => {
	const buffer = { current: ["hello"] };
	assert.equal(
		restoreDeletionOnce(buffer, () => false),
		false,
	);
	assert.deepEqual(buffer.current, ["hello"]);
	assert.equal(
		restoreDeletionOnce(buffer, () => true),
		true,
	);
	assert.deepEqual(buffer.current, []);
});
test("line deletion removes the logical line and handles both ends", () => {
	assert.deepEqual(lineRange("one\ntwo\nthree", caret(5)), { start: 4, end: 8 });
	assert.deepEqual(lineRange("one\ntwo", caret(7)), { start: 3, end: 7 });
	assert.deepEqual(lineRange("one\ntwo", caret(1)), { start: 0, end: 4 });
	assert.deepEqual(lineRange("\nnext", caret(0)), { start: 0, end: 1 });
	assert.deepEqual(lineRange("", caret(0)), { start: 0, end: 0 });
});
test("word deletion handles English, spaces, punctuation, Chinese and emoji", () => {
	assert.deepEqual(previousWordRange("hello world   ", caret(14)), { start: 6, end: 14 });
	assert.deepEqual(previousWordRange("foo.bar", caret(7)), { start: 4, end: 7 });
	assert.deepEqual(previousWordRange("hello,", caret(6)), { start: 0, end: 6 });
	assert.deepEqual(previousWordRange("你好世界", caret(4)), { start: 2, end: 4 });
	assert.deepEqual(previousWordRange("hello 👋", caret(8)), { start: 6, end: 8 });
	assert.deepEqual(previousWordRange("hello", caret(0)), { start: 0, end: 0 });
});
test("deleting a selection takes exactly that selection", () => {
	assert.deepEqual(previousWordRange("one two three", { start: 2, end: 8 }), { start: 2, end: 8 });
	assert.deepEqual(lineRange("one two three", { start: 2, end: 8 }), { start: 2, end: 8 });
});
test("rich chip offsets, slicing and yank content remain intact", () => {
	const chip = { id: "file-1", label: "report.md", kind: "mention" };
	const value = ["ab", chip, "cd"];
	assert.equal(valueLength(value), 5);
	assert.equal(offsetText(value), "ab\ufffccd");
	assert.deepEqual(sliceValue(value, 1, 4), ["b", chip, "c"]);
	assert.equal(sliceValue(value, 2, 3)[0], chip);
	assert.deepEqual(previousWordRange(offsetText(value), caret(3)), { start: 2, end: 3 });
});
test("stash validates text and quote chips without losing their payload", () => {
	const quote = { kind: "quote", id: "q", label: "Quoted answer", text: "Complete quoted content" };
	const stash = makeStash(["draft ", quote], 42, 1000);
	assert.ok(stash);
	assert.deepEqual(stash.segments, ["draft ", quote]);
	assert.equal(stash.baseline, 42);
	assert.equal(stash.ready, false);
});
test("in-flight uploads are never stashed or put in the deletion buffer", () => {
	const upload = { id: "upload-1", label: "video.mov", kind: "upload" };
	assert.equal(hasUpload(["text", upload]), true);
	assert.equal(makeStash([upload], 42, 1000), undefined);
	assert.equal(hasUpload(["normal text"]), false);
});
