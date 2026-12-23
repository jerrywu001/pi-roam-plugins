import { useMessages } from "@earendil-works/pi-roam/v1/web";
import { usePreference } from "@earendil-works/pi-roam/v1/web/preferences";
import { useState } from "react";
import { helpMatches } from "./help-model.ts";
import { Icon } from "./icons.tsx";
import { displayChord } from "./keybindings.ts";
import { messages } from "./messages.ts";
import styles from "./navigator.module.css";
import { EditingBindingsPreference } from "./preferences.ts";

export function HelpPanel() {
	const { t } = useMessages(messages);
	const [query, setQuery] = useState("");
	const [bindings] = usePreference(EditingBindingsPreference);
	const label = (binding: string) => displayChord(binding) || t("noKey");
	const searchKeys = [
		...new Set([bindings.search && displayChord(bindings.search), displayChord("alt+k")].filter(Boolean)),
	].join(" / ");
	const groups = [
		[t("helpSettingsEntryTitle"), t("helpSettingsEntryBody")],
		[t("helpNavigationTitle"), t("helpNavigationBody")],
		[t("helpPreviewTitle"), t("helpPreviewBody")],
		[t("helpSearchTitle"), t("helpSearchBody", searchKeys)],
		[t("helpHistoryTitle"), t("helpHistoryBody")],
		[t("helpBookmarksTitle"), t("helpBookmarksBody")],
		[t("helpPromptsTitle"), t("helpPromptsBody")],
		[t("helpStashTitle"), t("helpStashBody", label(bindings.stash))],
		[t("helpEditingTitle"), t("helpEditingBody", label(bindings.line), label(bindings.word), label(bindings.yank))],
		[t("helpKeysTitle"), t("helpKeysBody")],
		[t("helpBackgroundTitle"), t("helpBackgroundBody")],
		[t("helpRefreshTitle"), t("helpRefreshBody")],
		[t("helpVideoTroubleTitle"), t("helpVideoTroubleBody")],
		[t("helpStorageTitle"), t("helpStorageBody")],
		[t("helpPrivacyTitle"), t("helpPrivacyBody")],
	];
	const filtered = groups.filter(([title, body]) => helpMatches(query, title, body));
	return (
		<section className={styles.helpPanel} aria-label={t("helpTitle")}>
			<div className={styles.helpHeading}>
				<h3>{t("helpTitle")}</h3>
				<div className={styles.helpSearch}>
					<Icon name="search" />
					<input
						type="search"
						value={query}
						aria-label={t("helpSearchLabel")}
						placeholder={t("helpSearchPlaceholder")}
						onChange={(event) => setQuery(event.target.value)}
						onKeyDown={(event) => {
							if (event.key === "Escape" && query) {
								event.preventDefault();
								event.stopPropagation();
								setQuery("");
							}
						}}
					/>
					{query && (
						<button type="button" aria-label={t("helpSearchClear")} onClick={() => setQuery("")}>
							<Icon name="clear" />
						</button>
					)}
				</div>
			</div>
			<p className={styles.helpIntro}>{t("helpIntro")}</p>
			{!filtered.length && <output className={styles.helpNoMatches}>{t("helpSearchEmpty")}</output>}
			{filtered.map(([title, body]) => (
				<details key={title} name="conversation-nav-help">
					<summary>
						<span>{title}</span>
						<Icon name="arrow" />
					</summary>
					<p>{body}</p>
				</details>
			))}
		</section>
	);
}
