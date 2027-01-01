export type Rect = { left: number; right: number; top: number; bottom: number };
/** The rail's offset from the reading area's selected edge, its width, and the gap kept from the text keyline. */
export const RAIL_INSET = 8;
export const RAIL_WIDTH = 36;
export const RAIL_GAP = 4;
/** The smallest gutter beside the reading area that holds the whole rail without covering text. */
export const RAIL_GUTTER = RAIL_INSET + RAIL_WIDTH + RAIL_GAP;
/** The column's inline padding needed so the rail keeps its gutter outside the text keyline. */
export function railPadding(columnEdge: number, scrollerEdge: number, basePadding: number, onRight = false): number {
	const gap = onRight ? scrollerEdge - columnEdge : columnEdge - scrollerEdge;
	return Math.max(basePadding, Math.ceil(RAIL_GUTTER - gap));
}
export function railLeft(left: number, width: number, onRight: boolean) {
	return left + (onRight ? width - RAIL_INSET - RAIL_WIDTH : RAIL_INSET);
}
/** Leave an inset at each pane edge and a gap between the rail and the card. */
export function previewWidth(paneWidth: number) {
	return Math.min(400, Math.max(0, paneWidth - RAIL_WIDTH - 3 * RAIL_INSET));
}
/** Align the card's actual center to the actual tick center; only viewport collisions may shift it. */
export function placePreview(
	anchor: Rect,
	width: number,
	height: number,
	viewport: { width: number; height: number; top?: number },
	onRight = false,
) {
	const margin = 8;
	const viewportTop = viewport.top ?? 0;
	const center = (anchor.top + anchor.bottom) / 2;
	const maximumTop = Math.max(viewportTop + margin, viewportTop + viewport.height - height - margin);
	const top = Math.max(viewportTop + margin, Math.min(maximumTop, center - height / 2));
	const before = anchor.left - width - margin;
	const after = anchor.right + margin;
	const leftCandidate = onRight
		? before >= margin
			? before
			: after
		: after + width <= viewport.width - margin
			? after
			: before;
	const left = Math.max(margin, Math.min(Math.max(margin, viewport.width - width - margin), leftCandidate));
	return { top, left };
}

/** Clicking an entry centers that exact row, not merely the closest visible row. Tall rows reveal their beginning. */
export function entryScrollTarget(
	scrollTop: number,
	maximum: number,
	reversed: boolean,
	row: Rect,
	viewport: Rect,
): number {
	const height = viewport.bottom - viewport.top;
	const rowHeight = row.bottom - row.top;
	const delta =
		rowHeight > height * 0.7
			? row.top - viewport.top - 24
			: (row.top + row.bottom - viewport.top - viewport.bottom) / 2;
	const range = Math.max(0, maximum);
	return Math.max(reversed ? -range : 0, Math.min(reversed ? 0 : range, scrollTop + delta));
}
