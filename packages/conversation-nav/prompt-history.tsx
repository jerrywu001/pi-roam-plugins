import { Composer, type ComposerValue } from "@earendil-works/elanor-react";
import { createPortal, useMe, useMessages } from "@earendil-works/pi-roam/v1/web";
import { usePreference } from "@earendil-works/pi-roam/v1/web/preferences";
import type { ComposerButtonProps } from "@earendil-works/pi-roam/v1/web/transcript";
import { useEffect, useEffectEvent, useMemo, useRef, useState } from "react";
import { moveHistory, useIndexedMessages } from "./history-index.ts";
import { messages as texts } from "./messages.ts";
import type { Message } from "./model.ts";
import styles from "./navigator.module.css";
import { PromptHistoryPreference } from "./preferences.ts";

type Recall = { messages: readonly Message[]; index: number; draft: ComposerValue; shown: ComposerValue };
const lengthOf = (value: ComposerValue) => value.reduce((n, p) => n + (typeof p === "string" ? p.length : 1), 0);

/** Inside Composer.Root via the official footer slot. All draft writes go through the host editor's public actions. */
export function PromptHistory({ where }: ComposerButtonProps) {
	const { t } = useMessages(texts);
	const [enabled] = usePreference(PromptHistoryPreference);
	const me = useMe();
	const key = where.session && where.conversation ? `${where.session}/${where.conversation}` : "";
	const messages = useIndexedMessages(key);
	const own = useMemo(
		() =>
			messages.filter(
				(m) => m.role === "user" && (m.person === undefined || (me?.kind === "person" && m.person === me.person)),
			),
		[messages, me],
	);
	const actions = Composer.useActions();
	const status = Composer.useStatus();
	const value = Composer.useValue((current: ComposerValue) => current);
	const marker = useRef<HTMLSpanElement>(null);
	const [field, setField] = useState<HTMLElement | null>(null);
	const recall = useRef<Recall | undefined>(undefined);
	const [label, setLabel] = useState<{ index: number; total: number }>();
	const applying = useRef(false);

	function replace(next: ComposerValue, event?: KeyboardEvent) {
		applying.current = true;
		actions.insert(next, { at: { start: 0, end: lengthOf(actions.getValue()) }, event });
		actions.focus({ at: "end" });
		applying.current = false;
	}
	const leave = useEffectEvent((restore: boolean) => {
		const state = recall.current;
		recall.current = undefined;
		setLabel(undefined);
		if (restore && state) replace(state.draft);
	});
	const onKey = useEffectEvent((event: KeyboardEvent) => {
		if (
			!enabled ||
			status.disabled ||
			status.readOnly ||
			event.defaultPrevented ||
			event.isComposing ||
			event.keyCode === 229 ||
			event.altKey ||
			event.ctrlKey ||
			event.metaKey ||
			event.shiftKey
		)
			return;
		const prompt = (event.target as Element | null)?.closest<HTMLElement>("[data-message][contenteditable='true']");
		if (
			!prompt ||
			!field?.contains(prompt) ||
			prompt.hasAttribute("data-composing") ||
			prompt.hasAttribute("data-popup-open")
		)
			return;
		let state = recall.current;
		if (state && actions.getValue() !== state.shown) {
			leave(false);
			state = undefined;
		}
		if (event.key === "Escape" && state) {
			event.preventDefault();
			event.stopPropagation();
			leave(true);
			return;
		}
		const direction = event.key === "ArrowUp" ? "up" : event.key === "ArrowDown" ? "down" : undefined;
		if (!direction || !actions.atEdge(direction)) return;
		const current = actions.getValue();
		// Never overwrite an existing draft on the first Up; rich chips count as content, too.
		if (!state && (direction !== "up" || lengthOf(current) !== 0 || !own.length)) return;
		const source = state?.messages ?? own;
		const next = moveHistory(source.length, state?.index ?? null, direction);
		event.preventDefault();
		event.stopPropagation();
		if (next === null) {
			leave(true);
			return;
		}
		const draft = state?.draft ?? current;
		replace([source[next]!.text], event);
		recall.current = { messages: source, index: next, draft, shown: actions.getValue() };
		setLabel({ index: next + 1, total: source.length });
	});
	useEffect(() => {
		const panel = marker.current?.closest<HTMLElement>("[data-composer]");
		const target = panel?.querySelector<HTMLElement>("[data-composer-field]") ?? null;
		setField(target);
		if (!panel || !key) return;
		const keydown = (event: KeyboardEvent) => onKey(event);
		panel.addEventListener("keydown", keydown, true);
		return () => panel.removeEventListener("keydown", keydown, true);
	}, [key]);
	useEffect(() => {
		if (!enabled) leave(false);
	}, [enabled]);
	useEffect(() => {
		if (!applying.current && recall.current && value !== recall.current.shown) leave(false);
	}, [value]);
	return (
		<span ref={marker} hidden data-prompt-history-marker="">
			{enabled &&
				label &&
				field &&
				createPortal(
					<div className={`${styles.scope} ${styles.historyBadge}`} data-prompt-history="" aria-live="polite">
						<span>{t("history", label.index, label.total)}</span>
						<span className={styles.historyKeys}>
							{t("historyKeys")}{" "}
							<button
								type="button"
								aria-label={t("exitHistoryLabel")}
								onMouseDown={(e) => e.preventDefault()}
								onClick={() => leave(true)}
							>
								{t("exitHistory")}
							</button>
						</span>
					</div>,
					field,
				)}
		</span>
	);
}
