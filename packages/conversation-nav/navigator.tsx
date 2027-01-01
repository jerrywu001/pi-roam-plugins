import type { SessionId } from "@earendil-works/pi-roam/v1";
import type { ConversationKey } from "@earendil-works/pi-roam/v1/harness";
import { useComponent, useMessages } from "@earendil-works/pi-roam/v1/web";
import { usePreference } from "@earendil-works/pi-roam/v1/web/preferences";
import { TranscriptEntryLink } from "@earendil-works/pi-roam/v1/web/transcript";
import {
	type CSSProperties,
	type MouseEvent,
	type ReactNode,
	useEffect,
	useId,
	useLayoutEffect,
	useMemo,
	useRef,
	useState,
} from "react";
import { useDestinationFlash } from "./destination.ts";
import { placePreview, previewWidth, railLeft, railPadding } from "./geometry.ts";
import { HelpPanel } from "./help-panel.tsx";
import { useHistory } from "./history.ts";
import { Icon } from "./icons.tsx";
import { SentImages } from "./image-strip.tsx";
import { displayChord, matchesChord } from "./keybindings.ts";
import { messages as texts } from "./messages.ts";
import { complete, search, suggest, type Turn, termsOf, turnIndexAt, windowCapacity, windowTurns } from "./model.ts";
import styles from "./navigator.module.css";
import { EditingBindingsPreference, NavigationPreference, RailOnRightPreference } from "./preferences.ts";
import { requestPageReload } from "./reload-page.ts";
import { rememberSearch, useSearchHistory } from "./search-history.ts";
import { SearchHistoryPanel } from "./search-history-panel.tsx";
import { SettingsEditor } from "./settings.tsx";

type SearchMode = "search" | "bookmarks" | "history" | "settings" | "help";
type Props = { session: SessionId; conversation: ConversationKey; root: HTMLElement };
type AppliedPadding = { element: HTMLElement; previous: string };
/** Restore the columns' own padding after the rail no longer needs the gutter. */
function restoreColumnPadding(applied: AppliedPadding[]) {
	for (const { element, previous } of applied) {
		if (previous) element.style.setProperty("--transcript-column-padding", previous);
		else element.style.removeProperty("--transcript-column-padding");
	}
}
/** The transcript's content column and the dock column holding the composer, which share the same keylines. */
function conversationColumns(scroller: HTMLElement, content: HTMLElement | null): HTMLElement[] {
	const columns: HTMLElement[] = content ? [content] : [];
	const section = scroller.closest<HTMLElement>("[data-transcript]");
	for (const container of [section, section?.parentElement]) {
		if (!container) continue;
		for (const column of container.querySelectorAll<HTMLElement>(
			":scope > [class*='_column_host'] > [class*='_column_column']",
		)) {
			if (!columns.includes(column)) columns.push(column);
		}
	}
	return columns;
}
export function Navigator({ session, conversation, root }: Props) {
	const { t } = useMessages(texts);
	const history = useHistory(session, conversation);
	const link = useComponent(TranscriptEntryLink);
	const [scroller, setScroller] = useState<HTMLElement | null>(null);
	const [position, setPosition] = useState({ left: 0, top: 0, height: 0, width: 0 });
	const gutter = useRef<{
		onRight?: boolean;
		width: number;
		content: HTMLElement | null;
		columns: HTMLElement[];
		applied: AppliedPadding[];
	}>({ width: -1, content: null, columns: [], applied: [] });
	const [active, setActive] = useState(0);
	const [hovered, setHovered] = useState<number | undefined>();
	const [frozenWindow, setFrozenWindow] = useState<readonly Turn[]>();
	const pointerInRail = useRef(false);
	const flash = useDestinationFlash(root);
	const [viewport, setViewport] = useState<{ first: number; last: number }>();
	const [onRight] = usePreference(RailOnRightPreference);
	const [configuration] = usePreference(NavigationPreference);
	const [bindings] = usePreference(EditingBindingsPreference);
	const [dialogPlacement, setDialogPlacement] = useState({ left: 0, top: 0 });
	const [mode, setMode] = useState<SearchMode>("search");
	const settingsOpen = mode === "settings";
	const bookmarksOnly = mode === "bookmarks";
	const historyOpen = mode === "history";
	const helpOpen = mode === "help";
	const resultsVisible = mode === "search" || bookmarksOnly;
	const [savedSearches, setSavedSearches] = useSearchHistory(`${session}:${conversation}`);
	const [preview, setPreview] = useState<Turn | undefined>();
	const previewAnchor = useRef<HTMLAnchorElement | null>(null);
	const previewElement = useRef<HTMLElement | null>(null);
	const [previewPlacement, setPreviewPlacement] = useState({ top: 0, left: 0 });
	const [open, setOpen] = useState(false);
	const [query, setQuery] = useState("");
	const [selected, setSelected] = useState(0);
	const [bookmarks, setBookmarks] = useState<Set<number>>(() => {
		try {
			const value: unknown = JSON.parse(localStorage.getItem(`conversation-nav:${session}:${conversation}`) ?? "[]");
			return new Set(Array.isArray(value) ? value.filter((id): id is number => Number.isSafeInteger(id)) : []);
		} catch {
			return new Set();
		}
	});
	const [storageError, setStorageError] = useState(false);
	const searchButton = useRef<HTMLButtonElement>(null);
	const dialog = useRef<HTMLDialogElement>(null);
	const input = useRef<HTMLInputElement>(null);
	const rows = useRef<HTMLDivElement>(null);
	const previewTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
	const id = useId();

	useEffect(() => {
		const find = () => setScroller(root.querySelector<HTMLElement>("[data-transcript-scroller]"));
		find();
		const observer = new MutationObserver(find);
		observer.observe(root, { childList: true, subtree: true });
		return () => observer.disconnect();
	}, [root]);
	useEffect(() => {
		if (!scroller) return;
		let frame = 0;
		const measure = () => {
			frame = 0;
			const r = scroller.getBoundingClientRect();
			const left = r.left + scroller.clientLeft;
			const width = scroller.clientWidth;
			const content = scroller.querySelector<HTMLElement>("[data-selectable]");
			const columns = conversationColumns(scroller, content);
			const layout = gutter.current;
			const sameLayout =
				layout.onRight === onRight &&
				layout.width === width &&
				layout.content === content &&
				layout.columns.length === columns.length &&
				layout.columns.every((column, index) => column === columns[index]);
			if (!sameLayout) {
				restoreColumnPadding(layout.applied);
				layout.applied = [];
				if (content) {
					const basePadding =
						Number.parseFloat(getComputedStyle(content)[onRight ? "paddingRight" : "paddingLeft"]) || 0;
					const bounds = content.getBoundingClientRect();
					const padding = railPadding(
						onRight ? bounds.right : bounds.left,
						onRight ? left + width : left,
						basePadding,
						onRight,
					);
					if (padding > basePadding) {
						const value = `${padding}px`;
						for (const column of columns) {
							const previous = column.style.getPropertyValue("--transcript-column-padding");
							column.style.setProperty("--transcript-column-padding", value);
							layout.applied.push({ element: column, previous });
						}
					}
				}
				layout.onRight = onRight;
				layout.width = width;
				layout.content = content;
				layout.columns = columns;
			}
			setPosition((old) => {
				const next = { left, top: Math.max(8, r.top), height: r.height, width };
				return Object.keys(next).every((k) => next[k as keyof typeof next] === old[k as keyof typeof old])
					? old
					: next;
			});
			const anchors = [...scroller.querySelectorAll<HTMLElement>("[data-scroll-anchor^='entry:']")];
			let entry = 0;
			let distance = Infinity;
			let first = Infinity,
				last = 0;
			for (const el of anchors) {
				const rect = el.getBoundingClientRect();
				if (rect.bottom < r.top || rect.top > r.bottom) continue;
				const entryId = Number(el.dataset.scrollAnchor?.slice(6));
				first = Math.min(first, entryId);
				last = Math.max(last, entryId);
				const d = Math.abs(rect.top - (r.top + Math.min(r.height * 0.3, 160)));
				if (d < distance) {
					distance = d;
					entry = Number(el.dataset.scrollAnchor?.slice(6));
				}
			}
			if (entry && history.turns.length) {
				setActive(history.turns[turnIndexAt(history.turns, entry)]!.id);
				setViewport((old) => (old?.first === first && old.last === last ? old : { first, last }));
			}
		};
		const queue = () => {
			if (!frame) frame = requestAnimationFrame(measure);
		};
		const resize = new ResizeObserver(queue);
		resize.observe(scroller);
		resize.observe(root);
		const mutation = new MutationObserver(queue);
		mutation.observe(scroller, { childList: true, subtree: true });
		scroller.addEventListener("scroll", queue, { passive: true });
		window.addEventListener("resize", queue);
		window.addEventListener("scroll", queue, true);
		measure();
		return () => {
			resize.disconnect();
			mutation.disconnect();
			scroller.removeEventListener("scroll", queue);
			window.removeEventListener("resize", queue);
			window.removeEventListener("scroll", queue, true);
			cancelAnimationFrame(frame);
		};
	}, [scroller, root, history.turns, onRight]);

	useEffect(() => {
		const shortcut = (e: KeyboardEvent) => {
			if (e.defaultPrevented || e.isComposing || root.getBoundingClientRect().width <= 0) return;
			const find = matchesChord(bindings.search, e);
			const alternate = e.altKey && e.code === "KeyK" && !e.ctrlKey && !e.metaKey;
			if (!find && !alternate) return;
			const focused = document.activeElement;
			if (focused instanceof HTMLElement && !dialog.current?.contains(focused)) {
				const editor = focused.closest("input, textarea, [contenteditable='true']");
				if (editor && !focused.closest("[data-message]")) return;
				const otherSession = focused.closest("[data-coding-session], [data-transcript-session]");
				if (otherSession && otherSession !== root) return;
			}
			e.preventDefault();
			if (find) {
				setMode("search");
				setOpen(true);
				requestAnimationFrame(() => {
					input.current?.focus();
					input.current?.select();
				});
			} else setOpen((value) => !value);
		};
		document.addEventListener("keydown", shortcut);
		return () => document.removeEventListener("keydown", shortcut);
	}, [root, bindings.search]);
	useLayoutEffect(() => {
		const el = dialog.current;
		if (!el || position.width <= 0) return;
		if (!open) {
			if (el.open) {
				el.close();
				searchButton.current?.focus({ preventScroll: true });
			}
			return;
		}
		setPreview(undefined);
		if (!el.open) {
			el.showModal();
			input.current?.focus();
		}
		const center = () => {
			const area = root.getBoundingClientRect();
			const read = scroller?.getBoundingClientRect() ?? area;
			const width = el.offsetWidth,
				height = el.offsetHeight;
			const viewportTop = window.visualViewport?.offsetTop ?? 0;
			const viewportHeight = window.visualViewport?.height ?? window.innerHeight;
			const left = Math.max(12, Math.min(window.innerWidth - width - 12, (read.left + read.right - width) / 2));
			const top = Math.max(
				viewportTop + 12,
				Math.min(viewportTop + viewportHeight - height - 12, (area.top + area.bottom - height) / 2),
			);
			setDialogPlacement((old) => (old.left === left && old.top === top ? old : { left, top }));
		};
		const observer = new ResizeObserver(center);
		observer.observe(el);
		observer.observe(root);
		if (scroller) observer.observe(scroller);
		window.addEventListener("resize", center);
		center();
		return () => {
			observer.disconnect();
			window.removeEventListener("resize", center);
		};
	}, [open, root, scroller, position]);
	useEffect(() => () => clearTimeout(previewTimer.current), []);
	useEffect(() => {
		const layout = gutter.current;
		return () => {
			restoreColumnPadding(layout.applied);
			layout.applied = [];
			layout.width = -1;
			layout.content = null;
			layout.columns = [];
		};
	}, []);

	function toggleBookmark(entry: number) {
		setBookmarks((old) => {
			const next = new Set(old);
			if (next.has(entry)) next.delete(entry);
			else next.add(entry);
			try {
				localStorage.setItem(`conversation-nav:${session}:${conversation}`, JSON.stringify([...next]));
				setStorageError(false);
			} catch {
				setStorageError(true);
			}
			return next;
		});
	}
	const messages = useMemo(
		() => (bookmarksOnly ? history.messages.filter((m) => bookmarks.has(m.id)) : history.messages),
		[bookmarksOnly, bookmarks, history.messages],
	);
	const hits = useMemo(() => search(messages, query), [messages, query]);
	const suggestions = useMemo(() => suggest(history.words, query), [history.words, query]);
	const results = query.trim()
		? hits.map((hit) => ({ ...hit.message, text: hit.snippet }))
		: bookmarksOnly
			? messages
					.filter((message) => bookmarks.has(message.id))
					.slice()
					.reverse()
			: [];

	const shown = results.slice(0, 80);
	const selectableCount = historyOpen ? savedSearches.length : resultsVisible ? shown.length : 0;
	useEffect(() => {
		setSelected((i) => Math.min(i, Math.max(0, selectableCount - 1)));
	}, [selectableCount]);
	const capacity = windowCapacity(position.height, configuration.minimum, configuration.maximum);
	const computedWindow = useMemo(
		() => windowTurns(history.turns, active, capacity, viewport),
		[history.turns, active, capacity, viewport],
	);
	const windowed = frozenWindow ?? computedWindow;
	useEffect(() => {
		rows.current
			?.querySelector<HTMLElement>(
				historyOpen ? `[data-history-index="${selected}"]` : `[data-result-index="${selected}"]`,
			)
			?.scrollIntoView({ block: "nearest" });
	}, [selected, historyOpen]);
	useLayoutEffect(() => {
		const anchor = previewAnchor.current;
		const card = previewElement.current;
		if (!preview || open || !anchor || !card) return;
		if (position.height <= 0 || !windowed.some((turn) => turn.id === preview.id)) {
			setPreview(undefined);
			return;
		}
		const place = () => {
			if (!anchor.isConnected) {
				setPreview(undefined);
				return;
			}
			const box = card.getBoundingClientRect();
			const next = placePreview(
				anchor.getBoundingClientRect(),
				box.width,
				box.height,
				{
					width: window.innerWidth,
					height: window.visualViewport?.height ?? window.innerHeight,
					top: window.visualViewport?.offsetTop ?? 0,
				},
				onRight,
			);
			setPreviewPlacement((old) => (old.top === next.top && old.left === next.left ? old : next));
		};
		const observer = new ResizeObserver(place);
		observer.observe(card);
		observer.observe(anchor);
		observer.observe(root);
		window.addEventListener("resize", place);
		place();
		return () => {
			observer.disconnect();
			window.removeEventListener("resize", place);
		};
	}, [preview, open, position, windowed, root, onRight]);
	// Links retain Coding's native reveal behavior, including entries not mounted in its window.
	function entryLink(entry: number, children: (href: string) => ReactNode) {
		return (
			<TranscriptEntryLink
				key={entry}
				session={session}
				conversation={conversation}
				entry={entry as Parameters<typeof TranscriptEntryLink>[0]["entry"]}
			>
				{children}
			</TranscriptEntryLink>
		);
	}
	function jump(event: MouseEvent<HTMLAnchorElement>, entry: number) {
		if (!event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey && event.button === 0) flash(entry);
	}
	function close() {
		setOpen(false);
	}
	function updateQuery(value: string) {
		setQuery(value);
		setMode((old) => (old === "bookmarks" ? "bookmarks" : "search"));
		setSelected(0);
	}
	function showPreview(turn: Turn, anchor: HTMLAnchorElement) {
		clearTimeout(previewTimer.current);
		previewAnchor.current = anchor;
		setPreview(turn);
	}
	function hidePreview() {
		previewTimer.current = setTimeout(() => setPreview(undefined), 160);
	}
	const visible =
		history.available &&
		Boolean(link) &&
		position.width > 0 &&
		position.height > 160 &&
		root.getClientRects().length > 0;
	const cardWidth = previewWidth(position.width);
	const style = {
		"--nav-left": `${railLeft(position.left, position.width, onRight)}px`,
		"--reload-left": `${position.left + (onRight ? 12 : position.width - 44)}px`,
		"--reload-top": `${position.top + 10}px`,
		"--nav-top": `${position.top + position.height / 2}px`,
		"--nav-height": `${Math.min(560, position.height - 48)}px`,
		"--panel-left": `${dialogPlacement.left}px`,
		"--panel-top": `${dialogPlacement.top}px`,
	} as CSSProperties;
	const pictures =
		history.available && scroller ? (
			<SentImages workspace={session} entries={history.entries} scroller={scroller} />
		) : null;
	if (!visible) return pictures;
	return (
		<div className={styles.scope} style={style} data-conversation-navigator="">
			{pictures}
			<button
				type="button"
				className={styles.pageReload}
				aria-label={t("backgroundReloadPage")}
				title={t("backgroundReloadHint")}
				onClick={() => requestPageReload(t("backgroundReloadConfirm"))}
			>
				<Icon name="reset" />
			</button>
			<nav
				className={styles.rail}
				data-right={onRight || undefined}
				aria-label={t("navigation")}
				onPointerEnter={() => {
					pointerInRail.current = true;
					setFrozenWindow((old) => old ?? computedWindow);
				}}
				onPointerLeave={(event) => {
					pointerInRail.current = false;
					if (!event.currentTarget.contains(document.activeElement)) setFrozenWindow(undefined);
					setHovered(undefined);
					hidePreview();
				}}
			>
				<button
					ref={searchButton}
					className={styles.searchTrigger}
					type="button"
					aria-label={`${t("searchPlaceholder")} (${displayChord(bindings.search)} / ${displayChord("alt+k")})`}
					aria-haspopup="dialog"
					aria-expanded={open}
					onClick={() => {
						setMode("search");
						setOpen(true);
					}}
				>
					<Icon name="search" />
				</button>
				<div className={styles.divider} />
				<div
					className={styles.ticks}
					onPointerLeave={() => {
						setHovered(undefined);
						hidePreview();
					}}
				>
					{windowed.map((turn, index) =>
						entryLink(turn.id, (href) => (
							<a
								key={turn.id}
								href={href}
								className={styles.tick}
								data-active={turn.id === active ? "" : undefined}
								data-saved={bookmarks.has(turn.id) ? "" : undefined}
								aria-label={t("turnLabel", turn.number, turn.text.slice(0, 80))}
								aria-current={turn.id === active ? "step" : undefined}
								onFocus={(event) => {
									showPreview(turn, event.currentTarget);
									setFrozenWindow((old) => old ?? computedWindow);
									setHovered(index);
								}}
								onBlur={(event) => {
									if (
										!pointerInRail.current &&
										!event.currentTarget.closest("nav")?.contains(event.relatedTarget as Node | null)
									)
										setFrozenWindow(undefined);
									hidePreview();
									setHovered(undefined);
								}}
								onPointerEnter={(event) => {
									showPreview(turn, event.currentTarget);
									setFrozenWindow((old) => old ?? computedWindow);
									setHovered(index);
								}}
								onClick={(event) => {
									jump(event, turn.id);
									setActive(turn.id);
									setPreview(undefined);
								}}
							>
								<span
									style={{
										transform: `scaleX(${hovered === undefined ? 1 : 1 + 1.1 * Math.exp(-((index - hovered) ** 2) / 2.88)})`,
									}}
								/>
							</a>
						)),
					)}
				</div>
				<button
					type="button"
					className={`${styles.iconButton} ${styles.railSettings}`}
					aria-label={t("navSettings")}
					title={t("navSettings")}
					aria-haspopup="dialog"
					aria-expanded={open && settingsOpen}
					onClick={() => {
						setMode("settings");
						setOpen(true);
					}}
				>
					<Icon name="settings" />
				</button>
			</nav>
			{preview && !open && cardWidth >= 48 && (
				<section
					ref={previewElement}
					className={styles.preview}
					style={{ ...previewPlacement, width: cardWidth }}
					onPointerEnter={() => clearTimeout(previewTimer.current)}
					onPointerLeave={hidePreview}
					aria-label={t("preview")}
				>
					<div className={styles.previewMeta}>
						<span>{t("turn", preview.number)}</span>
						<time>{t("time", preview.time)}</time>
						<button
							type="button"
							className={styles.iconButton}
							data-saved={bookmarks.has(preview.id) ? "" : undefined}
							aria-label={bookmarks.has(preview.id) ? t("removeBookmark") : t("addBookmark")}
							aria-pressed={bookmarks.has(preview.id)}
							onClick={() => toggleBookmark(preview.id)}
						>
							<Icon name="bookmark" />
						</button>
					</div>
					{entryLink(preview.id, (href) => (
						<a
							className={styles.previewTitle}
							href={href}
							onClick={(event) => {
								jump(event, preview.id);
								setPreview(undefined);
							}}
						>
							{preview.text}
						</a>
					))}
					<p className={styles.previewReply}>{preview.reply || t("noReply")}</p>
					{storageError && <output>{t("bookmarkError")}</output>}
				</section>
			)}
			<dialog
				ref={dialog}
				className={styles.dialog}
				aria-labelledby={`${id}-title`}
				onKeyDown={(e) => {
					if (e.key === "Escape") close();
				}}
				onCancel={() => setOpen(false)}
				onClose={() => setOpen(false)}
				onClick={(e) => {
					if (e.target === e.currentTarget) close();
				}}
			>
				<div className={styles.dialogContent}>
					<div className={styles.searchHead}>
						<Icon name="search" />
						<div className={styles.searchInput}>
							<input
								ref={input}
								value={query}
								placeholder={t("searchPlaceholder")}
								aria-label={t("searchPlaceholder")}
								role="combobox"
								aria-autocomplete="list"
								aria-expanded={resultsVisible || historyOpen}
								aria-controls={
									historyOpen ? `${id}-history-results` : resultsVisible ? `${id}-results` : undefined
								}
								aria-activedescendant={
									historyOpen && savedSearches[selected]
										? `${id}-history-${selected}`
										: resultsVisible && shown[selected]
											? `${id}-result-${selected}`
											: undefined
								}
								onChange={(event) => updateQuery(event.target.value)}
								onKeyDown={(event) => {
									if (event.nativeEvent.isComposing) return;
									if (event.key === "ArrowDown" || event.key === "ArrowUp") {
										event.preventDefault();
										setSelected((index) =>
											selectableCount
												? (index + (event.key === "ArrowDown" ? 1 : -1) + selectableCount) % selectableCount
												: 0,
										);
									} else if (event.key === "Enter") {
										event.preventDefault();
										rows.current
											?.querySelector<HTMLElement>(
												historyOpen
													? `[data-history-index="${selected}"]`
													: `[data-result-index="${selected}"] a`,
											)
											?.click();
									} else if (
										event.key === "Tab" &&
										!event.shiftKey &&
										resultsVisible &&
										query.trim() &&
										suggestions[0]
									) {
										event.preventDefault();
										updateQuery(complete(query, suggestions[0].text));
									}
								}}
							/>
							{query && (
								<button
									type="button"
									className={`${styles.iconButton} ${styles.clearSearch}`}
									aria-label={t("clearSearch")}
									title={t("clearSearch")}
									onClick={() => {
										updateQuery("");
										input.current?.focus();
									}}
								>
									<Icon name="clear" />
								</button>
							)}
						</div>
						<button
							type="button"
							className={styles.closeSearchButton}
							aria-label={t("closeSearch")}
							onClick={close}
						>
							<span>{t("close")}</span>
							<kbd>Esc</kbd>
						</button>
					</div>
					<div className={styles.contextLine}>
						<h2 id={`${id}-title`}>{t("currentConversation")}</h2>
						<span>{history.loading ? t("indexing") : t("turns", history.turns.length)}</span>
						<div className={styles.contextActions}>
							{mode !== "search" && (
								<button
									type="button"
									className={styles.iconButton}
									aria-label={t("backToSearch")}
									title={t("backToSearch")}
									onClick={() => {
										setMode("search");
										setSelected(0);
										input.current?.focus();
									}}
								>
									<Icon name="back" />
								</button>
							)}
							<button
								type="button"
								className={`${styles.iconButton} ${styles.settingsTrigger}`}
								aria-label={t("searchHistoryTitle")}
								title={t("searchHistoryTitle")}
								aria-pressed={historyOpen}
								onClick={() => {
									setMode(historyOpen ? "search" : "history");
									setSelected(0);
								}}
							>
								<Icon name="history" />
							</button>
							<button
								type="button"
								className={styles.filter}
								aria-pressed={bookmarksOnly}
								onClick={() => {
									setMode(bookmarksOnly ? "search" : "bookmarks");
									setSelected(0);
								}}
							>
								<Icon name="bookmark" />
								{t("bookmarks")}
								{bookmarks.size ? <span>{bookmarks.size}</span> : null}
							</button>
							<button
								type="button"
								className={`${styles.iconButton} ${styles.settingsTrigger}`}
								aria-label={t("navSettings")}
								title={t("navSettings")}
								aria-pressed={settingsOpen}
								onClick={() => setMode(settingsOpen ? "search" : "settings")}
							>
								<Icon name="settings" />
							</button>
							<button
								type="button"
								className={`${styles.iconButton} ${styles.settingsTrigger}`}
								aria-label={t("helpTitle")}
								title={t("helpTitle")}
								aria-pressed={helpOpen}
								onClick={() => setMode(helpOpen ? "search" : "help")}
							>
								<Icon name="help" />
							</button>
						</div>
					</div>
					{settingsOpen ? (
						<SettingsEditor active={open} />
					) : helpOpen ? (
						<HelpPanel />
					) : historyOpen ? (
						<SearchHistoryPanel
							terms={savedSearches}
							selected={selected}
							onSelect={setSelected}
							listRef={rows}
							id={id}
							onPick={(term) => {
								setMode("search");
								setQuery(term);
								setSelected(0);
								requestAnimationFrame(() => input.current?.focus());
							}}
						/>
					) : (
						<>
							{query.trim() && suggestions.length > 0 && (
								<fieldset className={styles.suggestions} aria-label={t("suggestions")}>
									<span>{query.trim() ? t("complete") : t("keywords")}</span>
									{suggestions.map((s) => (
										<button
											key={s.text}
											type="button"
											onClick={() => {
												updateQuery(query.trim() ? complete(query, s.text) : s.text);
												input.current?.focus();
											}}
										>
											{s.text}
											<small>{s.count}</small>
										</button>
									))}
								</fieldset>
							)}
							<div className={styles.resultHeading} aria-live="polite">
								<span>
									{query.trim()
										? `${t("matches", results.length)}${history.loading ? t("indexingSuffix") : ""}`
										: bookmarksOnly
											? t("savedMessages")
											: t("searchScope")}
								</span>
								<span>{query.trim() && suggestions.length ? t("tabComplete") : ""}</span>
							</div>
							<div
								ref={rows}
								className={styles.results}
								id={`${id}-results`}
								role="listbox"
								aria-label={t("conversationMessages")}
							>
								{shown.map((m, i) => (
									<div
										key={m.id}
										className={styles.result}
										role="option"
										tabIndex={-1}
										id={`${id}-result-${i}`}
										aria-selected={selected === i}
										data-result-index={i}
										onPointerMove={() => setSelected(i)}
									>
										{entryLink(m.id, (href) => (
											<a
												href={href}
												tabIndex={-1}
												onClick={(event) => {
													setSavedSearches((old) =>
														rememberSearch(
															old,
															query,
															Boolean(query.trim()) && hits.some((hit) => hit.message.id === m.id),
														),
													);
													jump(event, m.id);
													close();
												}}
											>
												<span className={styles.resultMeta}>
													<span className={styles.role}>{m.role === "user" ? t("you") : "Pi"}</span>
													<time>{t("time", m.time)}</time>
												</span>
												<span className={styles.resultText}>
													<Highlighted text={m.text} query={query} />
												</span>
												<span className={styles.resultArrow}>
													<Icon name="arrow" />
												</span>
											</a>
										))}
										<button
											className={styles.resultSave}
											type="button"
											tabIndex={selected === i ? 0 : -1}
											aria-label={bookmarks.has(m.id) ? t("removeBookmark") : t("addBookmark")}
											aria-pressed={bookmarks.has(m.id)}
											data-saved={bookmarks.has(m.id) ? "" : undefined}
											onClick={() => toggleBookmark(m.id)}
										>
											<Icon name="bookmark" />
										</button>
									</div>
								))}
								{shown.length === 0 && (
									<div className={styles.empty}>
										<Icon name={bookmarksOnly ? "bookmark" : "search"} />
										<p>
											{query.trim()
												? t("nothingFound")
												: bookmarksOnly
													? t("noBookmarks")
													: history.loading
														? t("reading")
														: t("startSearch")}
										</p>
										<span>
											{query.trim()
												? t("tryShorter")
												: bookmarksOnly
													? t("bookmarkHint")
													: t("startSearchHint")}
										</span>
									</div>
								)}
							</div>
						</>
					)}

					{history.error && (
						<div className={styles.error} role="alert">
							{t("readFailed")}
							<button type="button" onClick={history.retry}>
								{t("retry")}
							</button>
						</div>
					)}
					{storageError && <output className={styles.error}>{t("bookmarkSessionOnly")}</output>}
					<footer className={styles.footer}>
						<span>
							<kbd>↑</kbd>
							<kbd>↓</kbd> {t("choose")} <kbd>↵</kbd> {historyOpen ? t("useTerm") : t("locate")}
						</span>
						<span>
							{results.length > 80 ? t("first80") : t("searchScope")}
							<kbd>esc</kbd> {t("close")}
						</span>
					</footer>
				</div>
			</dialog>
		</div>
	);
}

function Highlighted({ text, query }: { text: string; query: string }) {
	const terms = termsOf(query);
	if (!terms.length) return <>{text}</>;
	const pattern = new RegExp(`(${terms.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`, "giu");
	return (
		<>
			{text
				.split(pattern)
				.map((part, index) =>
					terms.includes(part.toLocaleLowerCase()) ? <mark key={`${index}-${part}`}>{part}</mark> : part,
				)}
		</>
	);
}
