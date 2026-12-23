import { useEffect, useState } from "react";
import {
	type BackgroundSource,
	backgroundMime,
	MAX_BACKGROUND_BYTES,
	MAX_BACKGROUND_PIXELS,
	MAX_BACKGROUND_VIDEO_BYTES,
} from "./background-model.ts";

export type BackgroundErrorCode =
	| "format"
	| "size"
	| "videoSize"
	| "dimensions"
	| "decode"
	| "storage"
	| "missing"
	| "url"
	| "policy"
	| "read"
	| "videoTimeout"
	| "playback";
let connection: Promise<IDBDatabase> | undefined;
function database(): Promise<IDBDatabase> {
	if (connection) return connection;
	connection = new Promise((resolve, reject) => {
		if (typeof indexedDB === "undefined") {
			reject(new Error("storage"));
			return;
		}
		const request = indexedDB.open("wuchao-conversation-nav-backgrounds", 1);
		request.onupgradeneeded = () => {
			if (!request.result.objectStoreNames.contains("assets")) request.result.createObjectStore("assets");
		};
		request.onsuccess = () => {
			request.result.onversionchange = () => {
				request.result.close();
				connection = undefined;
			};
			resolve(request.result);
		};
		request.onerror = () => {
			connection = undefined;
			reject(new Error("storage"));
		};
		request.onblocked = () => {
			connection = undefined;
			reject(new Error("storage"));
		};
	});
	return connection;
}
export type BackgroundBackup = { key: string; blob: Blob };
const assetPrefix = (person: string) => `${person}/desktop/`;
/** One committed file per account/desktop. Deletion and replacement share a transaction. */
export async function saveBackgroundAsset(
	person: string,
	id: string,
	blob: Blob,
	previousId?: string,
): Promise<BackgroundBackup | undefined> {
	const db = await database();
	return new Promise((resolve, reject) => {
		const transaction = db.transaction("assets", "readwrite");
		const store = transaction.objectStore("assets");
		const prefix = assetPrefix(person),
			key = `${prefix}${id}`;
		let backup: BackgroundBackup | undefined;
		if (previousId) {
			const previousKey = `${prefix}${previousId}`;
			const request = store.get(previousKey);
			request.onsuccess = () => {
				if (request.result instanceof Blob) backup = { key: previousKey, blob: request.result };
			};
		}
		store.put(blob, key);
		const cursor = store.openKeyCursor(IDBKeyRange.bound(prefix, `${prefix}\uffff`));
		cursor.onsuccess = () => {
			const item = cursor.result;
			if (!item) return;
			if (item.key !== key) store.delete(item.key);
			item.continue();
		};
		transaction.oncomplete = () => resolve(backup);
		transaction.onerror = transaction.onabort = () => reject(new Error("storage"));
	});
}
/** A canceled selection can restore its previous blob, but cannot overwrite a newer replacement. */
export async function rollbackBackgroundAsset(
	person: string,
	id: string,
	backup: BackgroundBackup | undefined,
): Promise<void> {
	const db = await database();
	return new Promise((resolve, reject) => {
		const transaction = db.transaction("assets", "readwrite");
		const store = transaction.objectStore("assets"),
			key = `${assetPrefix(person)}${id}`;
		const request = store.get(key);
		request.onsuccess = () => {
			if (!(request.result instanceof Blob)) return;
			store.delete(key);
			if (backup) store.put(backup.blob, backup.key);
		};
		transaction.oncomplete = () => resolve();
		transaction.onerror = transaction.onabort = () => reject(new Error("storage"));
	});
}
/** Remove current media and any old orphaned copies, without touching another account or mobile scope. */
export async function clearBackgroundAssets(person: string): Promise<void> {
	const db = await database();
	return new Promise((resolve, reject) => {
		const transaction = db.transaction("assets", "readwrite");
		const store = transaction.objectStore("assets"),
			prefix = assetPrefix(person);
		const cursor = store.openKeyCursor(IDBKeyRange.bound(prefix, `${prefix}\uffff`));
		cursor.onsuccess = () => {
			const item = cursor.result;
			if (!item) return;
			store.delete(item.key);
			item.continue();
		};
		transaction.oncomplete = () => resolve();
		transaction.onerror = transaction.onabort = () => reject(new Error("storage"));
	});
}
export async function removeBackgroundAsset(person: string, source: BackgroundSource): Promise<void> {
	if (source?.kind !== "upload") return;
	const db = await database();
	return new Promise((resolve, reject) => {
		const transaction = db.transaction("assets", "readwrite");
		transaction.objectStore("assets").delete(`${person}/desktop/${source.id}`);
		transaction.oncomplete = () => resolve();
		transaction.onerror = transaction.onabort = () => reject(new Error("storage"));
	});
}
async function readBackgroundAsset(person: string, id: string): Promise<Blob> {
	const db = await database();
	return new Promise((resolve, reject) => {
		const transaction = db.transaction("assets", "readonly");
		const request = transaction.objectStore("assets").get(`${person}/desktop/${id}`);
		request.onsuccess = () =>
			request.result instanceof Blob ? resolve(request.result) : reject(new Error("missing"));
		request.onerror = () => reject(new Error("storage"));
	});
}
export function isVideoBackground(source: BackgroundSource): boolean {
	return source?.kind === "upload" ? source.mime === "video/mp4" : source?.kind === "url" && source.media === "video";
}
/** Check image decoding / video metadata before saving. Playback decoding is checked by the connected video element. */
export function validateBackgroundMedia(url: string, video: boolean, signal?: AbortSignal): Promise<void> {
	return new Promise((resolve, reject) => {
		let settled = false;
		let policyBlocked = false;
		const policy = (event: SecurityPolicyViolationEvent) => {
			if (
				(event.effectiveDirective === "media-src" || event.effectiveDirective === "img-src") &&
				(event.blockedURI === url ||
					event.blockedURI === new URL(url).origin ||
					(url.startsWith("blob:") && ["blob", "blob:"].includes(event.blockedURI)))
			)
				policyBlocked = true;
		};
		document.addEventListener("securitypolicyviolation", policy);
		const image = video ? undefined : new Image();
		const clip = video ? document.createElement("video") : undefined;
		const timer = setTimeout(() => finish(video ? "videoTimeout" : "decode"), video ? 10000 : 15000);
		const abort = () => finish("decode");
		signal?.addEventListener("abort", abort, { once: true });
		function finish(error?: BackgroundErrorCode) {
			if (settled) return;
			settled = true;
			clearTimeout(timer);
			signal?.removeEventListener("abort", abort);
			document.removeEventListener("securitypolicyviolation", policy);
			if (clip) {
				clip.onloadedmetadata = null;
				clip.onloadeddata = null;
				clip.onerror = null;
				clip.pause();
				clip.removeAttribute("src");
				clip.load();
				clip.remove();
			}
			if (image) {
				image.onload = null;
				image.onerror = null;
				if (error) image.removeAttribute("src");
			}
			error ? reject(new Error(policyBlocked ? "policy" : error)) : resolve();
		}
		if (signal?.aborted) {
			finish("decode");
			return;
		}
		const check = (width: number, height: number) =>
			finish(!width || !height ? "decode" : width * height > MAX_BACKGROUND_PIXELS ? "dimensions" : undefined);
		if (clip) {
			clip.muted = true;
			clip.playsInline = true;
			clip.preload = "metadata";
			clip.setAttribute("aria-hidden", "true");
			clip.tabIndex = -1;
			clip.style.position = "fixed";
			clip.style.width = "1px";
			clip.style.height = "1px";
			clip.style.opacity = "0";
			clip.style.pointerEvents = "none";
			document.body.append(clip);
			// WebKit may never emit loadeddata for a non-playing validation video.
			clip.onloadedmetadata = () => check(clip.videoWidth, clip.videoHeight);
			clip.onloadeddata = () => check(clip.videoWidth, clip.videoHeight);
			clip.onerror = () => finish("decode");
			clip.src = url;
			clip.load();
		} else if (image) {
			image.referrerPolicy = "no-referrer";
			image.onload = () => check(image.naturalWidth, image.naturalHeight);
			image.onerror = () => finish("decode");
			image.src = url;
		}
	});
}
export async function prepareBackgroundFile(
	file: File,
	signal?: AbortSignal,
): Promise<{ blob: Blob; mime: "image/jpeg" | "image/png" | "image/webp" | "image/gif" | "video/mp4" }> {
	let bytes: Uint8Array;
	try {
		bytes = new Uint8Array(await file.slice(0, 12).arrayBuffer());
	} catch {
		throw new Error("read");
	}
	if (!file.size) throw new Error("read");
	const mime = backgroundMime(bytes);
	if (!mime) throw new Error("format");
	if (!file.size || file.size > (mime === "video/mp4" ? MAX_BACKGROUND_VIDEO_BYTES : MAX_BACKGROUND_BYTES))
		throw new Error(mime === "video/mp4" ? "videoSize" : "size");
	const blob = file.slice(0, file.size, mime);
	const url = URL.createObjectURL(blob);
	try {
		await validateBackgroundMedia(url, mime === "video/mp4", signal);
	} finally {
		URL.revokeObjectURL(url);
	}
	return { blob, mime };
}
export function backgroundError(error: unknown): BackgroundErrorCode {
	const code = error instanceof Error ? error.message : "storage";
	return (
		(
			[
				"format",
				"size",
				"videoSize",
				"dimensions",
				"decode",
				"storage",
				"missing",
				"url",
				"policy",
				"read",
				"videoTimeout",
				"playback",
			] as const
		).find((key) => key === code) ?? "storage"
	);
}
export function useBackgroundMedia(
	person: string | undefined,
	source: BackgroundSource,
): { key: string; src?: string; error?: BackgroundErrorCode; loading: boolean } {
	const key = JSON.stringify(source);
	const [state, setState] = useState<{ key: string; src?: string; error?: BackgroundErrorCode; loading: boolean }>({
		key: "null",
		loading: false,
	});
	useEffect(() => {
		let alive = true;
		let objectUrl: string | undefined;
		if (!person || key === "null") {
			setState({ key, loading: false });
			return;
		}
		const media = JSON.parse(key) as Exclude<BackgroundSource, null>;
		setState({ key, loading: true });
		if (media.kind === "url") setState({ key, src: media.url, loading: false });
		else
			void readBackgroundAsset(person, media.id)
				.then((blob) => {
					if (!alive) return;
					objectUrl = URL.createObjectURL(blob);
					setState({ key, src: objectUrl, loading: false });
				})
				.catch((error: unknown) => {
					if (alive) setState({ key, loading: false, error: backgroundError(error) });
				});
		return () => {
			alive = false;
			const released = objectUrl;
			// Let child media effects stop playback before revoking their shared resource.
			if (released) queueMicrotask(() => URL.revokeObjectURL(released));
		};
	}, [person, key]);
	return state.key === key ? state : { key, loading: Boolean(source) };
}
