import { Composer, type ComposerValue } from "@earendil-works/elanor-react";
import { createPortal, useMe, useMessages, usePageSlot } from "@earendil-works/pi-roam/v1/web";
import { usePreference } from "@earendil-works/pi-roam/v1/web/preferences";
import type { ComposerButtonProps } from "@earendil-works/pi-roam/v1/web/transcript";
import { useEffect, useEffectEvent, useMemo, useRef, useState } from "react";
import {
	hasUpload,
	lineRange,
	offsetText,
	previousWordRange,
	promptSelection,
	restoreDeletionOnce,
	sliceValue,
	valueLength,
} from "./editing-model.ts";
import { makeStash, PromptStash } from "./editing-state.ts";
import { useIndexedMessages } from "./history-index.ts";
import { matchesChord } from "./keybindings.ts";
import { messages as texts } from "./messages.ts";
import styles from "./navigator.module.css";
import { EditingBindingsPreference } from "./preferences.ts";

type Notice = "upload" | "occupied" | "unsupported" | "restored";
export function EditingShortcuts({ where }: ComposerButtonProps) {
	const { t } = useMessages(texts);
	const me = useMe();
	const key = where.session && where.conversation ? `${where.session}/${where.conversation}` : "";
	const person = me?.kind === "person" ? me.person : undefined;
	const [stash, setStash] = usePageSlot(PromptStash, `${person ?? "unknown"}:${key}`);
	const messages = useIndexedMessages(key);
	const own = useMemo(
		() => messages.filter((m) => m.role === "user" && (m.person === undefined || m.person === person)),
		[messages, person],
	);
	const actions = Composer.useActions();
	const status = Composer.useStatus();
	const value = Composer.useValue((current: ComposerValue) => current);
	const [bindings] = usePreference(EditingBindingsPreference);
	const marker = useRef<HTMLSpanElement>(null);
	const killed = useRef<ComposerValue>([]);
	const [field, setField] = useState<HTMLElement | null>(null);
	const [notice, setNotice] = useState<Notice>();

	const restore = useEffectEvent((manual: boolean) => {
		if (!stash || status.disabled || status.readOnly) return;
		const current = actions.getValue();
		if (!manual && valueLength(current) !== 0) return;
		const content: ComposerValue = valueLength(current) ? [...stash.segments, "\n\n"] : stash.segments;
		// Prepending on manual restore preserves anything typed since the last send.
		if (actions.insert(content, { at: { start: 0, end: 0 } })) {
			setStash(null);
			setNotice("restored");
			if (manual) actions.focus({ at: "caret" });
		}
	});
	const onKey = useEffectEvent((event: KeyboardEvent) => {
		if (
			!person ||
			status.disabled ||
			status.readOnly ||
			event.defaultPrevented ||
			event.isComposing ||
			event.keyCode === 229
		)
			return;
		const prompt = (event.target as Element | null)?.closest<HTMLElement>("[data-message][contenteditable='true']");
		if (!prompt || !field?.contains(prompt) || prompt.hasAttribute("data-composing")) return;
		const kind = matchesChord(bindings.stash, event)
			? "stash"
			: matchesChord(bindings.line, event)
				? "line"
				: matchesChord(bindings.word, event)
					? "word"
					: matchesChord(bindings.yank, event)
						? "yank"
						: undefined;
		if (!kind) return;
		event.preventDefault();
		event.stopPropagation();
		if (kind === "stash" && event.repeat) return;
		const current = actions.getValue();
		if (kind === "stash") {
			if (stash) {
				if (valueLength(current) === 0) restore(true);
				else setNotice("occupied");
				return;
			}
			if (!valueLength(current)) return;
			if (hasUpload(current)) {
				setNotice("upload");
				return;
			}
			const saved = makeStash(current, own.at(-1)?.id ?? 0, Date.now());
			if (!saved) {
				setNotice("unsupported");
				return;
			}
			setStash(saved);
			if (!actions.insert([], { at: { start: 0, end: valueLength(current) }, event })) {
				setStash(null);
				return;
			}
			setNotice(undefined);
			return;
		}
		const selection = promptSelection(prompt);
		if (!selection) return;
		if (kind === "yank") {
			if (!event.repeat) restoreDeletionOnce(killed, (content) => actions.insert(content, { at: selection, event }));
			return;
		}
		const text = offsetText(current);
		const range = kind === "line" ? lineRange(text, selection) : previousWordRange(text, selection);
		const removed = sliceValue(current, range.start, range.end);
		if (!removed.length) return;
		if (hasUpload(removed)) {
			setNotice("upload");
			return;
		}
		if (actions.insert([], { at: range, event })) killed.current = removed;
	});
	useEffect(() => {
		const panel = marker.current?.closest<HTMLElement>("[data-composer]");
		setField(panel?.querySelector<HTMLElement>("[data-composer-field]") ?? null);
		if (!panel || !key) return;
		const listen = (event: KeyboardEvent) => onKey(event);
		panel.addEventListener("keydown", listen, true);
		return () => panel.removeEventListener("keydown", listen, true);
	}, [key]);
	useEffect(() => {
		if (!stash || !person || !key || status.disabled || status.readOnly) return;
		const sent = stash.ready || own.some((message) => message.id > stash.baseline && message.time >= stash.createdAt);
		if (!sent) return;
		if (valueLength(value) === 0) restore(false);
		else if (!stash.ready) setStash({ ...stash, ready: true });
	}, [stash, own, value, person, key, status.disabled, status.readOnly, setStash]);
	useEffect(() => {
		if (!notice) return;
		const timer = setTimeout(() => setNotice(undefined), 5000);
		return () => clearTimeout(timer);
	}, [notice]);
	const noticeKey =
		notice === "upload"
			? "uploadsPending"
			: notice === "occupied"
				? "stashOccupied"
				: notice === "unsupported"
					? "stashUnsupported"
					: "stashRestored";
	return (
		<span ref={marker} hidden>
			{field &&
				(stash || notice) &&
				createPortal(
					<div className={`${styles.scope} ${styles.stashBadge}`} data-prompt-stash="">
						<output>{notice ? t(noticeKey) : stash?.ready ? t("stashReady") : t("stashWaiting")}</output>
						{stash && (
							<button
								type="button"
								onMouseDown={(event) => event.preventDefault()}
								onClick={() => restore(true)}
							>
								{t("restoreStash")}
							</button>
						)}
					</div>,
					field,
				)}
		</span>
	);
}
