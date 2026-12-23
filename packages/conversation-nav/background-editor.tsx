import { uuidv7 } from "@earendil-works/pi-roam/v1";
import { useMessages } from "@earendil-works/pi-roam/v1/web";
import { useEffect, useId, useRef, useState } from "react";
import styles from "./background.module.css";
import {
	type BackgroundErrorCode,
	backgroundError,
	clearBackgroundAssets,
	isVideoBackground,
	prepareBackgroundFile,
	rollbackBackgroundAsset,
	saveBackgroundAsset,
	useBackgroundMedia,
	validateBackgroundMedia,
} from "./background-assets.ts";
import { useReducedBackgroundMotion } from "./background-host.tsx";
import { type BackgroundSettings, DEFAULT_BACKGROUND, normalizeImageUrl } from "./background-model.ts";
import { useBackgroundSettings } from "./background-state.ts";
import { Icon } from "./icons.tsx";
import { messages } from "./messages.ts";
import { requestPageReload } from "./reload-page.ts";

export function BackgroundEditor({ active }: { active: boolean }) {
	const { t } = useMessages(messages);
	const { settings, setSettings, person } = useBackgroundSettings();
	const media = useBackgroundMedia(person, settings.source);
	const reduced = useReducedBackgroundMotion();
	const input = useRef<HTMLInputElement>(null),
		previewVideo = useRef<HTMLVideoElement>(null);
	const feedback = useRef<HTMLDivElement>(null);
	const operation = useRef(0),
		abort = useRef<AbortController | undefined>(undefined);
	const [busy, setBusy] = useState(false);
	const [uploadName, setUploadName] = useState("");
	const [savingMedia, setSavingMedia] = useState(false);
	const [error, setError] = useState<BackgroundErrorCode>();
	const [storageWarning, setStorageWarning] = useState(false);
	const [url, setUrl] = useState(settings.source?.kind === "url" ? settings.source.url : "");
	const [urlMedia, setUrlMedia] = useState<"image" | "video">(
		settings.source?.kind === "url" ? settings.source.media : "image",
	);
	const id = useId();
	useEffect(
		() => () => {
			operation.current++;
			abort.current?.abort();
		},
		[],
	);
	useEffect(() => {
		const player = previewVideo.current;
		if (!player || !media.src) return;
		const update = () => {
			if (active && settings.enabled && settings.motion && !reduced && document.visibilityState === "visible") {
				player.muted = true;
				void player.play().catch(() => {
					/* Browser autoplay restrictions still allow the manual controls. */
				});
			} else player.pause();
		};
		document.addEventListener("visibilitychange", update);
		update();
		return () => {
			document.removeEventListener("visibilitychange", update);
			player.pause();
		};
	}, [active, settings.enabled, settings.motion, reduced, media.src]);
	function commit(next: BackgroundSettings | ((old: BackgroundSettings) => BackgroundSettings)) {
		const persisted = setSettings(next);
		setStorageWarning(!persisted);
		return persisted;
	}
	async function upload(file: File) {
		if (!person) return;
		setUploadName(file.name);
		setSavingMedia(false);
		const run = ++operation.current;
		abort.current?.abort();
		const controller = new AbortController();
		abort.current = controller;
		setBusy(true);
		setError(undefined);
		try {
			const prepared = await prepareBackgroundFile(file, controller.signal);
			if (run !== operation.current) return;
			const source: Exclude<BackgroundSettings["source"], null> = {
				kind: "upload",
				id: uuidv7(),
				name: file.name.slice(0, 256),
				mime: prepared.mime,
			};
			setSavingMedia(true);
			const backup = await saveBackgroundAsset(
				person,
				source.id,
				prepared.blob,
				settings.source?.kind === "upload" ? settings.source.id : undefined,
			);
			if (run !== operation.current) {
				await rollbackBackgroundAsset(person, source.id, backup).catch(() => {});
				return;
			}
			commit((old) => ({ ...old, source, enabled: true }));
		} catch (reason) {
			if (run === operation.current) setError(backgroundError(reason));
		} finally {
			if (run === operation.current) setBusy(false);
		}
	}
	async function applyUrl() {
		if (!person || busy) return;
		setUploadName("");
		setSavingMedia(false);
		const normalized = normalizeImageUrl(url, window.location.protocol === "https:");
		if (!normalized) {
			setError("url");
			return;
		}
		const run = ++operation.current;
		abort.current?.abort();
		const controller = new AbortController();
		abort.current = controller;
		setBusy(true);
		setError(undefined);
		try {
			await validateBackgroundMedia(normalized, urlMedia === "video", controller.signal);
			if (run !== operation.current) return;
			const persisted = commit((old) => {
				return {
					...old,
					source: { kind: "url", id: uuidv7(), url: normalized, media: urlMedia },
					enabled: true,
				};
			});
			setUrl(normalized);
			if (persisted) void clearBackgroundAssets(person).catch(() => {});
		} catch (reason) {
			if (run === operation.current) setError(backgroundError(reason));
		} finally {
			if (run === operation.current) setBusy(false);
		}
	}
	async function clear() {
		operation.current++;
		abort.current?.abort();
		setBusy(false);
		setError(undefined);
		setUrl("");
		setUrlMedia("image");
		commit((old) => ({ ...old, enabled: false, source: null }));
		if (person) {
			try {
				await clearBackgroundAssets(person);
			} catch {
				setError("storage");
			}
		}
	}
	const errorKey = {
		format: "backgroundFormatError",
		size: "backgroundSizeError",
		videoSize: "backgroundVideoSizeError",
		dimensions: "backgroundDimensionsError",
		decode: "backgroundDecodeError",
		storage: "backgroundStorageError",
		read: "backgroundReadError",
		videoTimeout: "backgroundVideoTimeout",
		playback: "backgroundPlaybackError",
		missing: "backgroundMissingError",
		url: "backgroundUrlError",
		policy: "backgroundPolicyError",
	} as const;
	const currentError = error ?? media.error;
	useEffect(() => {
		if (!busy && (currentError || storageWarning))
			feedback.current?.scrollIntoView({ block: "nearest", behavior: "auto" });
	}, [currentError, storageWarning, busy]);
	const sliders = [
		{ key: "opacity", label: t("backgroundOpacity"), max: 100, unit: "%" },
		{ key: "mask", label: t("backgroundMask"), max: 100, unit: "%" },
		{ key: "panelOpacity", label: t("backgroundPanelOpacity"), max: 100, unit: "%" },
		{ key: "chromeOpacity", label: t("backgroundChromeOpacity"), max: 100, unit: "%" },
		{ key: "glassBlur", label: t("backgroundGlassBlur"), max: 30, unit: "px" },
		{ key: "wallpaperBlur", label: t("backgroundWallpaperBlur"), max: 30, unit: "px" },
	] as const;
	const video = isVideoBackground(settings.source);
	function startVideo() {
		const player = document.querySelector<HTMLVideoElement>("[data-conversation-background] video");
		if (!player) {
			setError("decode");
			return;
		}
		setError(undefined);
		player.muted = true;
		void player
			.play()
			.catch((reason: unknown) =>
				setError(reason instanceof DOMException && reason.name === "NotAllowedError" ? "playback" : "decode"),
			);
	}
	const previewStyle = {
		opacity: settings.opacity / 100,
		objectFit: settings.fit,
		filter: settings.wallpaperBlur ? `blur(${settings.wallpaperBlur}px)` : undefined,
	};
	return (
		<section className={styles.editor} aria-label={t("backgroundTitle")}>
			<div className={styles.editorHeading}>
				<div>
					<h3>{t("backgroundTitle")}</h3>
					<p>{t("backgroundDescription")}</p>
				</div>
				<button
					type="button"
					className={styles.secondaryButton}
					disabled={!settings.source}
					onClick={() => {
						void clear();
					}}
				>
					{t("backgroundClear")}
				</button>
			</div>
			<div ref={feedback} className={styles.feedback}>
				{currentError && (
					<p
						key={`${currentError}:${operation.current}`}
						className={`${styles.error} ${currentError === "policy" ? styles.policyWarning : ""}`}
						role="alert"
					>
						{currentError === "policy" && (
							<strong className={styles.warningTitle}>{t("backgroundPolicyTitle")}</strong>
						)}
						{t(errorKey[currentError])}
						{currentError === "policy" && (
							<button
								type="button"
								className={styles.secondaryButton}
								onClick={() => requestPageReload(t("backgroundReloadConfirm"))}
							>
								{t("backgroundReloadPage")}
							</button>
						)}
					</p>
				)}
				{storageWarning && (
					<p className={styles.error} role="alert">
						{t("backgroundStorageWarning")}
					</p>
				)}
			</div>
			{busy && (
				<output className={styles.uploadProgress}>
					{uploadName && <strong>{uploadName}</strong>}
					{savingMedia ? t("backgroundSavingMedia") : t("backgroundProcessing")}
				</output>
			)}
			<figure className={styles.preview} aria-label={t("backgroundPreview")}>
				{media.src ? (
					<>
						{video ? (
							<video
								key={settings.source?.id}
								ref={previewVideo}
								src={active ? media.src : undefined}
								muted
								playsInline
								loop
								autoPlay={active && settings.enabled && settings.motion && !reduced}
								controls
								preload={active && settings.enabled && settings.motion && !reduced ? "auto" : "metadata"}
								style={previewStyle}
								className={styles.previewMedia}
								onError={(event) => {
									if (event.currentTarget.isConnected && event.currentTarget.getAttribute("src"))
										setError("decode");
								}}
							/>
						) : (
							<img
								src={media.src}
								alt=""
								referrerPolicy="no-referrer"
								style={previewStyle}
								className={styles.previewMedia}
								onError={(event) => {
									if (event.currentTarget.isConnected) setError("decode");
								}}
							/>
						)}
						<div className={styles.previewMask} style={{ opacity: settings.mask / 100 }} />
						<div
							className={styles.previewChrome}
							style={{
								background: `color-mix(in srgb, var(--semantic-color-background-canvas) ${settings.chromeOpacity}%, transparent)`,
								backdropFilter: settings.glassBlur ? `blur(${settings.glassBlur}px)` : undefined,
							}}
						>
							{t("backgroundChromeSample")}
						</div>
						<div
							className={styles.previewPane}
							style={{
								background: `color-mix(in srgb, var(--cn-wallpaper-fill, var(--semantic-color-background-fill-secondary)) ${settings.panelOpacity}%, transparent)`,
								backdropFilter: `blur(${settings.glassBlur}px)`,
							}}
						>
							{t("backgroundGlassSample")}
						</div>
					</>
				) : (
					<div className={styles.previewEmpty}>
						<Icon name="image" />
						<span>{media.loading ? t("backgroundLoading") : t("backgroundNoMedia")}</span>
					</div>
				)}
			</figure>
			<div className={styles.uploadRow}>
				<input
					ref={input}
					hidden
					type="file"
					accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,.mp4"
					onChange={(event) => {
						const element = event.currentTarget;
						const file = element.files?.[0];
						// Keep the browser/WebView file selection alive until all reads and the IndexedDB commit finish.
						if (file)
							void upload(file).finally(() => {
								if (element.files?.[0] === file) element.value = "";
							});
					}}
				/>
				<button
					type="button"
					className={styles.primaryButton}
					disabled={busy || !person}
					onClick={() => input.current?.click()}
				>
					{busy ? (savingMedia ? t("backgroundSavingMedia") : t("backgroundProcessing")) : t("backgroundUpload")}
				</button>
				<output>
					{settings.source
						? settings.enabled
							? video
								? t("backgroundVideoReady")
								: t("backgroundEnabled")
							: t("backgroundDisabled")
						: ""}
				</output>
			</div>
			<p className={styles.hint}>{t("backgroundFormats")}</p>
			<label className={styles.fieldLabel} htmlFor={`${id}-url`}>
				{t("backgroundUrl")}
			</label>
			<div className={styles.urlRow}>
				<select
					aria-label={t("backgroundUrlType")}
					value={urlMedia}
					onChange={(event) => setUrlMedia(event.target.value as "image" | "video")}
				>
					<option value="image">{t("backgroundImage")}</option>
					<option value="video">MP4</option>
				</select>
				<input
					id={`${id}-url`}
					type="url"
					value={url}
					placeholder="https://…"
					onChange={(event) => {
						setUrl(event.target.value);
						if (/\.mp4(?:[?#]|$)/i.test(event.target.value)) setUrlMedia("video");
					}}
					onKeyDown={(event) => {
						if (event.key === "Enter") {
							event.preventDefault();
							void applyUrl();
						}
					}}
				/>
				<button
					type="button"
					className={styles.secondaryButton}
					disabled={busy || !url.trim()}
					onClick={() => {
						void applyUrl();
					}}
				>
					{t("backgroundApplyUrl")}
				</button>
			</div>

			<label className={styles.toggleRow}>
				<span>{t("backgroundEnable")}</span>
				<input
					type="checkbox"
					checked={settings.enabled}
					disabled={!settings.source || busy}
					onChange={(event) => {
						const enabled = event.target.checked;
						commit((old) => ({ ...old, enabled }));
					}}
				/>
			</label>
			{video && (
				<>
					<label className={styles.toggleRow}>
						<span>{t("backgroundMotion")}</span>
						<input
							type="checkbox"
							checked={settings.motion}
							onChange={(event) => {
								const motion = event.target.checked;
								commit((old) => ({ ...old, motion }));
							}}
						/>
					</label>
					<p className={styles.hint}>{reduced ? t("backgroundReducedMotion") : t("backgroundVideoHint")}</p>
				</>
			)}
			{video && settings.enabled && !reduced && (
				<button type="button" className={styles.secondaryButton} disabled={!settings.motion} onClick={startVideo}>
					{t("backgroundStartVideo")}
				</button>
			)}

			<h4>{t("backgroundEffects")}</h4>
			{sliders.map((slider) => (
				<div className={styles.sliderRow} key={slider.key}>
					<label htmlFor={`${id}-${slider.key}`}>{slider.label}</label>
					<input
						id={`${id}-${slider.key}`}
						type="range"
						min={0}
						max={slider.max}
						step={1}
						value={settings[slider.key]}
						onChange={(event) => {
							const value = event.target.valueAsNumber;
							commit((old) => ({ ...old, [slider.key]: value }));
						}}
					/>
					<output htmlFor={`${id}-${slider.key}`}>
						{settings[slider.key]}
						{slider.unit}
					</output>
				</div>
			))}
			<div className={styles.fitRow}>
				<span>{t("backgroundFit")}</span>
				<fieldset aria-label={t("backgroundFit")}>
					<button
						type="button"
						aria-pressed={settings.fit === "cover"}
						onClick={() => commit((old) => ({ ...old, fit: "cover" }))}
					>
						{t("backgroundCover")}
					</button>
					<button
						type="button"
						aria-pressed={settings.fit === "contain"}
						onClick={() => commit((old) => ({ ...old, fit: "contain" }))}
					>
						{t("backgroundContain")}
					</button>
				</fieldset>
			</div>
			<p className={styles.hint}>{t("backgroundReadability")}</p>
			<div className={styles.editorFooter}>
				<button
					type="button"
					className={styles.secondaryButton}
					onClick={() =>
						commit((old) => ({
							...DEFAULT_BACKGROUND,
							source: old.source,
							enabled: old.enabled,
							motion: old.motion,
						}))
					}
				>
					{t("backgroundResetEffects")}
				</button>
				<span>{t("backgroundAutoSave")}</span>
			</div>
			<p className={styles.hint}>{t("backgroundLocalHint")}</p>
			{settings.source?.kind === "url" && <p className={styles.hint}>{t("backgroundRemoteHint")}</p>}
		</section>
	);
}
