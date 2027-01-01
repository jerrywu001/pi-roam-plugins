import assert from "node:assert/strict";
import test from "node:test";
import {
	entryScrollTarget,
	placePreview,
	previewWidth,
	RAIL_GUTTER,
	RAIL_WIDTH,
	railLeft,
	railPadding,
} from "../geometry.ts";

test("a clicked visible entry is still explicitly centered by its own geometry", () => {
	const viewport = { left: 0, right: 800, top: 0, bottom: 600 };
	const target = { left: 0, right: 800, top: 80, bottom: 160 };
	const other = { left: 0, right: 800, top: 300, bottom: 380 };
	assert.equal(entryScrollTarget(1200, 2000, false, target, viewport), 1020);
	assert.notEqual(
		entryScrollTarget(1200, 2000, false, target, viewport),
		entryScrollTarget(1200, 2000, false, other, viewport),
	);
});
test("entry placement handles reversed scrolling and tall entries", () => {
	const viewport = { left: 0, right: 800, top: 0, bottom: 600 };
	assert.equal(entryScrollTarget(-200, 1500, true, { left: 0, right: 800, top: 50, bottom: 150 }, viewport), -400);
	assert.equal(entryScrollTarget(800, 2000, false, { left: 0, right: 800, top: -30, bottom: 870 }, viewport), 746);
});
test("preview center stays on hovered tick for different card heights", () => {
	const anchor = { left: 20, right: 68, top: 480, bottom: 492 };
	for (const height of [80, 140, 220]) {
		const position = placePreview(anchor, 400, height, { width: 1440, height: 1000 });
		assert.equal(position.top + height / 2, (anchor.top + anchor.bottom) / 2);
		assert.equal(position.left, anchor.right + 8);
	}
});
test("preview follows actual tick movement instead of turn index estimates", () => {
	const first = placePreview({ left: 20, right: 68, top: 480, bottom: 492 }, 400, 140, { width: 1440, height: 1000 });
	const second = placePreview({ left: 20, right: 68, top: 504, bottom: 516 }, 400, 140, { width: 1440, height: 1000 });
	assert.equal(second.top - first.top, 24);
});
test("the column padding reserves the rail's gutter in narrow panes without widening wide ones", () => {
	// Narrow panes pad their column 12px; the column itself starts at the reading area's left edge.
	assert.equal(railPadding(0, 0, 12), RAIL_GUTTER);
	assert.equal(railPadding(304, 304, 12), RAIL_GUTTER);
	// A wider reading area pads 32px; the rail still needs the whole gutter when the column fills the pane.
	assert.equal(railPadding(304, 304, 32), RAIL_GUTTER);
	// A centered column has already moved right, so it needs only the remainder of the gutter.
	assert.equal(railPadding(313, 304, 32), 304 + RAIL_GUTTER - 313);
	// Far enough right, the host's own padding is wider than the rail needs and stays untouched.
	assert.equal(railPadding(436, 304, 32), 32);
});
test("preview only shifts away from the tick center to avoid viewport clipping", () => {
	assert.equal(
		placePreview({ left: 20, right: 68, top: 0, bottom: 12 }, 400, 140, { width: 1440, height: 1000 }).top,
		8,
	);
	assert.equal(
		placePreview({ left: 20, right: 68, top: 980, bottom: 992 }, 400, 140, { width: 1440, height: 1000 }).top,
		852,
	);
});

test("rail stays inside the selected edge of the scrollable client area", () => {
	assert.equal(railLeft(200, 785, true), 941);
	assert.equal(railLeft(200, 785, false), 208);
	assert.equal(railPadding(976, 985, 12, true), 39);
	assert.equal(railPadding(900, 985, 12, true), 12);
});
test("right rail previews open inward even with space outside, flipping when necessary", () => {
	const viewport = { width: 1400, height: 800 };
	const anchor = { left: 700, right: 736, top: 200, bottom: 220 };
	assert.equal(placePreview(anchor, 400, 100, viewport, true).left, 292);
	assert.equal(placePreview(anchor, 400, 100, viewport, false).left, 744);
	assert.equal(placePreview({ ...anchor, left: 100, right: 136 }, 400, 100, viewport, true).left, 144);
});

for (const { start, width, onRight } of [
	{ start: 374, width: 426, onRight: false },
	{ start: 0, width: 448, onRight: true },
]) {
	test(`preview stays inside the split pane and leaves the ${onRight ? "right" : "left"} tick clickable`, () => {
		const left = railLeft(start, width, onRight);
		const anchor = { left, right: left + RAIL_WIDTH, top: 200, bottom: 220 };
		const size = previewWidth(width);
		const card = placePreview(anchor, size, 120, { width: 800, height: 600 }, onRight);
		assert.ok(size > 300);
		assert.ok(card.left >= start && card.left + size <= start + width);
		assert.ok(onRight ? card.left + size < anchor.left : card.left > anchor.right);
	});
}
