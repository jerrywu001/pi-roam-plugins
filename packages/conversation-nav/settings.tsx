import { ErrorLine, useAction, useMessages } from "@earendil-works/pi-roam/v1/web";
import { usePreference } from "@earendil-works/pi-roam/v1/web/preferences";
import { useEffect, useId, useState } from "react";
import backgroundStyles from "./background.module.css";
import { useDesktopBackground } from "./background-device.ts";
import { BackgroundEditor } from "./background-editor.tsx";
import { messages } from "./messages.ts";
import styles from "./navigator.module.css";
import {
	DEFAULT_SETTINGS,
	NavigationPreference,
	PromptHistoryPreference,
	RailOnRightPreference,
} from "./preferences.ts";
import { ShortcutSettings } from "./shortcut-settings.tsx";

function GeneralSettings() {
	const { t } = useMessages(messages);
	const [settings, setSettings] = usePreference(NavigationPreference);
	const [onRight, setOnRight] = usePreference(RailOnRightPreference);
	const [recall, setRecall] = usePreference(PromptHistoryPreference);
	const [minimum, setMinimum] = useState(String(settings.minimum));
	const [maximum, setMaximum] = useState(String(settings.maximum));
	const [invalid, setInvalid] = useState(false);
	const [saved, setSaved] = useState(false);
	const action = useAction();
	const id = useId();
	useEffect(() => {
		setMinimum(String(settings.minimum));
		setMaximum(String(settings.maximum));
	}, [settings.minimum, settings.maximum]);
	const changed = minimum !== String(settings.minimum) || maximum !== String(settings.maximum);
	return (
		<form
			className={styles.settings}
			onSubmit={(e) => {
				e.preventDefault();
				const min = Number(minimum),
					max = Number(maximum);
				if (!Number.isInteger(min) || !Number.isInteger(max) || min < 3 || max > 120 || max < min) {
					setInvalid(true);
					return;
				}
				setInvalid(false);
				void action.run(async (ctx) => {
					await setSettings({ minimum: min, maximum: max }, ctx);
					setSaved(true);
				});
			}}
		>
			<div className={styles.historySetting}>
				<label htmlFor={`${id}-recall`}>
					<span>{t("historyToggle")}</span>
					<small>{t("historyToggleHint")}</small>
				</label>
				<input
					id={`${id}-recall`}
					type="checkbox"
					role="switch"
					aria-checked={recall}
					checked={recall}
					disabled={action.pending}
					onChange={(e) => {
						const value = e.target.checked;
						void action.run((ctx) => setRecall(value, ctx));
					}}
				/>
			</div>

			<h3>{t("windowTitle")}</h3>
			<p>{t("windowDescription")}</p>
			<div className={styles.positionSetting}>
				<label htmlFor={`${id}-position`}>{t("railPosition")}</label>
				<select
					className={styles.railPosition}
					id={`${id}-position`}
					disabled={action.pending}
					value={onRight ? "right" : "left"}
					onChange={(e) => {
						const value = e.target.value === "right";
						void action.run((ctx) => setOnRight(value, ctx));
					}}
				>
					<option value="left">{t("railLeft")}</option>
					<option value="right">{t("railRight")}</option>
				</select>
			</div>
			<div className={styles.settingsFields}>
				<label htmlFor={`${id}-min`}>
					<span>{t("minimum")}</span>
					<input
						id={`${id}-min`}
						type="number"
						min={3}
						max={120}
						step={1}
						required
						value={minimum}
						onChange={(e) => {
							setMinimum(e.target.value);
							setSaved(false);
						}}
					/>
				</label>
				<label htmlFor={`${id}-max`}>
					<span>{t("maximum")}</span>
					<input
						id={`${id}-max`}
						type="number"
						min={3}
						max={120}
						step={1}
						required
						value={maximum}
						onChange={(e) => {
							setMaximum(e.target.value);
							setSaved(false);
						}}
					/>
				</label>
			</div>
			<p className={styles.settingsHint}>{t("windowHint")}</p>
			{invalid && (
				<p className={styles.error} role="alert">
					{t("invalidLimits")}
				</p>
			)}
			<ErrorLine text={action.error} />
			<div className={styles.settingsActions}>
				<button
					type="button"
					className={styles.resetButton}
					disabled={action.pending}
					onClick={() => {
						if (onRight) void action.run((ctx) => setOnRight(false, ctx));
						setInvalid(false);
						setMinimum(String(DEFAULT_SETTINGS.minimum));
						setMaximum(String(DEFAULT_SETTINGS.maximum));
						setSaved(false);
					}}
				>
					{t("reset")}
				</button>
				<output>{saved && !changed ? t("saved") : ""}</output>
				<button type="submit" className={styles.saveButton} disabled={action.pending || !changed}>
					{action.pending ? t("saving") : changed ? t("save") : t("saved")}
				</button>
			</div>
			<p className={styles.settingsHint}>{t("settingsHint")}</p>
			<ShortcutSettings />
		</form>
	);
}

export function SettingsEditor({ active = true }: { active?: boolean }) {
	const { t } = useMessages(messages);
	const desktop = useDesktopBackground();
	const [tab, setTab] = useState<"general" | "background">("general");
	const [visited, setVisited] = useState(false);
	const id = useId();
	const select = (value: "general" | "background") => {
		setTab(value);
		if (value === "background") setVisited(true);
	};
	return (
		<div className={backgroundStyles.settingsPage}>
			{desktop && (
				<div
					className={backgroundStyles.tabs}
					role="tablist"
					aria-label={t("settings")}
					onKeyDown={(event) => {
						if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
						event.preventDefault();
						const next =
							event.key === "Home"
								? "general"
								: event.key === "End"
									? "background"
									: tab === "general"
										? "background"
										: "general";
						select(next);
						event.currentTarget.querySelector<HTMLButtonElement>(`[data-bg-tab="${next}"]`)?.focus();
					}}
				>
					{(["general", "background"] as const).map((value) => (
						<button
							type="button"
							role="tab"
							key={value}
							data-bg-tab={value}
							id={`${id}-tab-${value}`}
							aria-selected={tab === value}
							aria-controls={`${id}-panel-${value}`}
							tabIndex={tab === value ? 0 : -1}
							onClick={() => select(value)}
						>
							{value === "general" ? t("settingsGeneral") : t("backgroundTitle")}
						</button>
					))}
				</div>
			)}
			<section
				role={desktop ? "tabpanel" : undefined}
				id={`${id}-panel-general`}
				aria-labelledby={desktop ? `${id}-tab-general` : undefined}
				hidden={desktop && tab !== "general"}
				className={backgroundStyles.settingsPanel}
			>
				<GeneralSettings />
			</section>
			{desktop && (
				<div
					role="tabpanel"
					id={`${id}-panel-background`}
					aria-labelledby={`${id}-tab-background`}
					hidden={tab !== "background"}
					className={backgroundStyles.settingsPanel}
				>
					{visited && <BackgroundEditor active={active && tab === "background"} />}
				</div>
			)}
		</div>
	);
}

export function NavigationPreferences() {
	return (
		<div className={styles.scope}>
			<SettingsEditor />
		</div>
	);
}
