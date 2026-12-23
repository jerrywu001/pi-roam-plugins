import { useCallback, useEffect, useRef, useState } from "react";
import { entryScrollTarget } from "./geometry.ts";
import styles from "./navigator.module.css";

type Request = { entry: number; nonce: number; force: boolean };
/** Native links load the entry. An explicit click also places that exact entry, even on a previously visited route. */
export function useDestinationFlash(root: HTMLElement) {
	const [request, setRequest] = useState<Request>();
	const marked = useRef<HTMLElement | undefined>(undefined);
	const pendingExplicit = useRef<number | undefined>(undefined);
	useEffect(() => {
		root.classList.add(styles.revealHost);
		const initial = Number(root.querySelector<HTMLElement>("[data-reveal-entry]")?.dataset.revealEntry);
		let lastNative = Number.isSafeInteger(initial) && initial > 0 ? initial : undefined;
		const follow = () => {
			const entry = Number(root.querySelector<HTMLElement>("[data-reveal-entry]")?.dataset.revealEntry);
			if (!Number.isSafeInteger(entry) || entry <= 0 || entry === lastNative) return;
			lastNative = entry;
			if (pendingExplicit.current !== undefined) return;
			setRequest((old) =>
				old?.entry === entry && old.force ? old : { entry, nonce: (old?.nonce ?? 0) + 1, force: false },
			);
		};
		const observer = new MutationObserver(follow);
		observer.observe(root, {
			childList: true,
			subtree: true,
			attributes: true,
			attributeFilter: ["data-reveal-entry"],
		});
		return () => {
			observer.disconnect();
			root.classList.remove(styles.revealHost);
			marked.current?.removeAttribute("data-conversation-nav-destination");
			marked.current?.removeAttribute("data-conversation-nav-flash");
		};
	}, [root]);
	useEffect(() => {
		if (!request) return;
		let frame = 0;
		let timer: ReturnType<typeof setTimeout> | undefined;
		let restoreTab: (() => void) | undefined;
		let wanted: HTMLElement | undefined;
		let firstSeen = 0;
		let stable = 0;
		const start = performance.now();
		const anchor = `entry:${request.entry}`;
		const clearWanted = () => {
			if (wanted?.dataset.scrollWanted === anchor) delete wanted.dataset.scrollWanted;
			wanted = undefined;
		};
		const find = () => {
			const now = performance.now();
			const row = root.querySelector<HTMLElement>(`[data-scroll-anchor="${anchor}"]`);
			const scroller =
				row?.closest<HTMLElement>("[data-transcript-scroller]") ??
				root.querySelector<HTMLElement>("[data-transcript-scroller]");
			if (
				!row &&
				request.force &&
				scroller &&
				now - start > 120 &&
				scroller.dataset.scrollWanted === undefined &&
				scroller.dataset.restoring === undefined
			) {
				// Ask the host list to load and draw this committed anchor, including a cached addressed visit.
				wanted = scroller;
				scroller.dataset.scrollWanted = anchor;
			}
			if (row && scroller) {
				if (!firstSeen) firstSeen = now;
				const rect = row.getBoundingClientRect(),
					bounds = scroller.getBoundingClientRect();
				if (request.force && now - firstSeen >= 120 && scroller.dataset.restoring === undefined) {
					const target = entryScrollTarget(
						scroller.scrollTop,
						scroller.scrollHeight - scroller.clientHeight,
						scroller.dataset.reversed !== undefined,
						rect,
						bounds,
					);
					if (Math.abs(scroller.scrollTop - target) > 1) {
						scroller.scrollTo({ top: target, behavior: "instant" });
						stable = 0;
					} else stable++;
				}
				const visible = rect.bottom > bounds.top && rect.top < bounds.bottom;
				const placed = request.force
					? stable >= 2
					: row.dataset.revealEntry === String(request.entry) || now - start > 300;
				if (visible && placed) {
					if (pendingExplicit.current === request.entry) pendingExplicit.current = undefined;
					clearWanted();
					marked.current?.removeAttribute("data-conversation-nav-destination");
					marked.current?.removeAttribute("data-conversation-nav-flash");
					marked.current = row;
					row.setAttribute("data-conversation-nav-destination", "");
					row.setAttribute("data-conversation-nav-flash", "");
					const oldTab = row.getAttribute("tabindex");
					restoreTab = () => {
						if (oldTab === null) row.removeAttribute("tabindex");
						else row.setAttribute("tabindex", oldTab);
					};
					row.setAttribute("tabindex", "-1");
					row.focus({ preventScroll: true });
					timer = setTimeout(() => {
						row.removeAttribute("data-conversation-nav-flash");
						row.removeAttribute("data-conversation-nav-destination");
						if (marked.current === row) marked.current = undefined;
						restoreTab?.();
					}, 2000);
					return;
				}
			}
			if (now - start < 10000) frame = requestAnimationFrame(find);
			else {
				clearWanted();
				if (pendingExplicit.current === request.entry) pendingExplicit.current = undefined;
			}
		};
		frame = requestAnimationFrame(find);
		return () => {
			cancelAnimationFrame(frame);
			clearTimeout(timer);
			clearWanted();
			restoreTab?.();
			marked.current?.removeAttribute("data-conversation-nav-flash");
		};
	}, [root, request]);
	return useCallback((entry: number) => {
		pendingExplicit.current = entry;
		setRequest((old) => ({ entry, nonce: (old?.nonce ?? 0) + 1, force: true }));
	}, []);
}
