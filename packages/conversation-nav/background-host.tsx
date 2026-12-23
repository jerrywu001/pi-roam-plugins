import { createPortal } from "@earendil-works/pi-roam/v1/web";
import { type CSSProperties, useEffect, useLayoutEffect, useRef, useState } from "react";
import styles from "./background.module.css";
import { isVideoBackground, useBackgroundMedia } from "./background-assets.ts";
import { useDesktopBackground } from "./background-device.ts";
import { useBackgroundSettings } from "./background-state.ts";

export function useReducedBackgroundMotion() {
	const [reduced, setReduced] = useState(
		() => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches,
	);
	useEffect(() => {
		const query = window.matchMedia("(prefers-reduced-motion: reduce)");
		const changed = () => setReduced(query.matches);
		query.addEventListener("change", changed);
		return () => query.removeEventListener("change", changed);
	}, []);
	return reduced;
}
function WallpaperVideo({
	src,
	play,
	style,
	onError,
}: {
	src: string;
	play: boolean;
	style: CSSProperties;
	onError(): void;
}) {
	const ref = useRef<HTMLVideoElement>(null);
	useEffect(() => {
		const video = ref.current;
		if (!video) return;
		const update = () => {
			if (play && document.visibilityState === "visible")
				void video.play().catch(() => {
					/* A blocked autoplay keeps the first frame, never emits audio. */
				});
			else video.pause();
		};
		document.addEventListener("visibilitychange", update);
		update();
		return () => {
			document.removeEventListener("visibilitychange", update);
			video.pause();
		};
	}, [play]);
	useEffect(() => {
		const video = ref.current;
		return () => {
			if (video) {
				video.pause();
				video.removeAttribute("src");
				video.load();
			}
		};
	}, []);
	return (
		<video
			ref={ref}
			src={src}
			className={styles.wallpaperMedia}
			style={style}
			muted
			loop
			playsInline
			autoPlay={play}
			preload="auto"
			aria-hidden="true"
			tabIndex={-1}
			onError={(event) => {
				if (event.currentTarget.isConnected && event.currentTarget.getAttribute("src")) onError();
			}}
		/>
	);
}
const BASE_TOKENS = {
	"--cn-wallpaper-canvas": "--semantic-color-background-canvas",
	"--cn-wallpaper-surface": "--semantic-color-background-surface",
	"--cn-wallpaper-fill": "--semantic-color-background-fill-secondary",
	"--cn-wallpaper-fill-hover": "--semantic-color-background-fill-secondary-hover",
	"--cn-wallpaper-fill-active": "--semantic-color-background-fill-secondary-active",
} as const;
export function BackgroundHost() {
	const { settings, person } = useBackgroundSettings();
	const reduced = useReducedBackgroundMotion();
	const desktop = useDesktopBackground();
	const source = settings.enabled && desktop ? settings.source : null;
	const media = useBackgroundMedia(person, source);
	const [failed, setFailed] = useState<string>();
	const active = Boolean(person && source && media.src && !media.error && failed !== source.id);
	useLayoutEffect(() => {
		if (!active) return;
		const root = document.documentElement;
		const colors = () => {
			root.classList.remove(styles.backgroundActive);
			const computed = getComputedStyle(root);
			for (const [name, token] of Object.entries(BASE_TOKENS))
				root.style.setProperty(
					name,
					computed.getPropertyValue(token).trim() || (name === "--cn-wallpaper-canvas" ? "#1b1b1b" : "#292929"),
				);
			root.classList.add(styles.backgroundActive);
		};
		const observer = new MutationObserver(colors);
		observer.observe(root, { attributes: true, attributeFilter: ["data-color-scheme"] });
		const scheme = window.matchMedia("(prefers-color-scheme: dark)");
		scheme.addEventListener("change", colors);
		colors();
		return () => {
			observer.disconnect();
			scheme.removeEventListener("change", colors);
			root.classList.remove(styles.backgroundActive);
			for (const name of Object.keys(BASE_TOKENS)) root.style.removeProperty(name);
			root.style.removeProperty("--cn-wallpaper-panel-opacity");
			root.style.removeProperty("--cn-wallpaper-chrome-opacity");
			root.style.removeProperty("--cn-wallpaper-glass-filter");
		};
	}, [active]);
	useLayoutEffect(() => {
		if (!active) return;
		document.documentElement.style.setProperty("--cn-wallpaper-panel-opacity", `${settings.panelOpacity}%`);
		document.documentElement.style.setProperty("--cn-wallpaper-chrome-opacity", `${settings.chromeOpacity}%`);
		document.documentElement.style.setProperty(
			"--cn-wallpaper-glass-filter",
			settings.glassBlur ? `blur(${settings.glassBlur}px)` : "none",
		);
	}, [active, settings.panelOpacity, settings.chromeOpacity, settings.glassBlur]);
	if (!active || !source || !media.src) return null;
	const style: CSSProperties = {
		opacity: settings.opacity / 100,
		objectFit: settings.fit,
		filter: settings.wallpaperBlur ? `blur(${settings.wallpaperBlur}px)` : undefined,
		transform: settings.wallpaperBlur && settings.fit === "cover" ? "scale(1.04)" : undefined,
	};
	return createPortal(
		<div className={styles.wallpaper} aria-hidden="true" data-conversation-background="">
			{isVideoBackground(source) ? (
				<WallpaperVideo
					key={source.id}
					src={media.src}
					style={style}
					play={settings.motion && !reduced}
					onError={() => setFailed(source.id)}
				/>
			) : (
				<img
					key={source.id}
					src={media.src}
					alt=""
					referrerPolicy="no-referrer"
					className={styles.wallpaperMedia}
					style={style}
					onError={(event) => {
						if (event.currentTarget.isConnected) setFailed(source.id);
					}}
				/>
			)}
			<div className={styles.wallpaperMask} style={{ opacity: settings.mask / 100 }} />
		</div>,
		document.body,
	);
}
