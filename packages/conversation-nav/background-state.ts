import { plugin, slotOf, useHost, useMe } from "@earendil-works/pi-roam/v1/web";
import { useCallback, useMemo, useSyncExternalStore } from "react";
import { type BackgroundSettings, DEFAULT_BACKGROUND, parseBackground } from "./background-model.ts";

const web = plugin("wuchao.conversation-nav");
const Wallpaper = web.pageSlot<BackgroundSettings>("background", {
	initial: DEFAULT_BACKGROUND,
	stored: { version: 1, parse: parseBackground },
});
export function useBackgroundSettings() {
	const me = useMe();
	const host = useHost();
	const person = me?.kind === "person" ? me.person : undefined;
	const slot = useMemo(() => slotOf(host, Wallpaper, `${person ?? "unknown"}:desktop`), [host, person]);
	const raw = useSyncExternalStore(slot.subscribe, slot.read, slot.read);
	// Page slots survive hot reload; normalize cached v1 data as well as stored records.
	const settings = useMemo(() => parseBackground(raw) ?? DEFAULT_BACKGROUND, [raw]);
	const setSettings = useCallback(
		(next: BackgroundSettings | ((old: BackgroundSettings) => BackgroundSettings)) =>
			slot.set((old) => (typeof next === "function" ? next(parseBackground(old) ?? DEFAULT_BACKGROUND) : next)),
		[slot],
	);
	return { settings, setSettings, person };
}
