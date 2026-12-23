import type { ComposerValue } from "@earendil-works/elanor-react";
import { arr, bool, checkValue, int, obj, oneOf, type Static, str, union } from "@earendil-works/pi-roam/v1";
import { plugin } from "@earendil-works/pi-roam/v1/web";
import { MentionChip } from "@earendil-works/pi-roam/v1/web/mentions";

// Never keep an in-flight upload. Landed mentions, pasted text and quotes remain rich segments.
const Segments = arr(
	union([str(), MentionChip, obj({ kind: oneOf("paste", "quote"), id: str(), label: str(), text: str() })]),
);
const Stashed = obj({ baseline: int({ min: 0 }), createdAt: int({ min: 0 }), ready: bool(), segments: Segments });
export type StashedPrompt = Static<typeof Stashed>;
export function makeStash(segments: ComposerValue, baseline: number, createdAt: number): StashedPrompt | undefined {
	const candidate = { baseline, createdAt, ready: false, segments };
	return checkValue(Stashed, candidate) === undefined ? (candidate as StashedPrompt) : undefined;
}
const web = plugin("wuchao.conversation-nav");
export const PromptStash = web.pageSlot<StashedPrompt | null>("prompt-stash", {
	initial: null,
	stored: {
		version: 1,
		evict: "last",
		parse: (value) =>
			value === null ? null : checkValue(Stashed, value) === undefined ? (value as StashedPrompt) : undefined,
	},
});
