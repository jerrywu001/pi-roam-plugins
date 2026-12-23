import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { backgroundError, prepareBackgroundFile, validateBackgroundMedia } from "../background-assets.ts";
import {
	backgroundDesktopEligible,
	backgroundMime,
	DEFAULT_BACKGROUND,
	normalizeImageUrl,
	parseBackground,
} from "../background-model.ts";

test("background transparency is conversation-scoped and overlays restore opaque theme tokens", () => {
	const css = readFileSync(new URL("../background.module.css", import.meta.url), "utf8");
	assert.doesNotMatch(css, /\.backgroundActive:root\s*\{\s*--semantic-color-background/);
	assert.ok(css.includes("[data-coding-session]"));
	assert.ok(css.includes("[data-transcript-session]"));
	for (const role of ["menu", "listbox", "dialog", "tooltip"]) assert.ok(css.includes(`[role="${role}"]`));
	assert.ok(css.includes("--semantic-color-background-surface: var(--cn-wallpaper-surface)"));
});

test("unreadable file handles surface a read error rather than a misleading storage failure", async () => {
	const file = {
		size: 100,
		slice: () => ({ arrayBuffer: () => Promise.reject(new Error("NotReadableError")) }),
	} as unknown as File;
	await assert.rejects(prepareBackgroundFile(file), { message: "read" });
	assert.equal(backgroundError(new Error("read")), "read");
});
test("empty selected files fail explicitly before any browser decoder is created", async () => {
	await assert.rejects(prepareBackgroundFile(new File([], "empty.png")), { message: "read" });
});
test("oversized raster files are refused before decoding", async () => {
	const file = {
		size: 13 * 1024 * 1024,
		slice: () => new Blob([new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10])]),
	} as unknown as File;
	await assert.rejects(prepareBackgroundFile(file), { message: "size" });
});

test("background defaults are disabled and local configuration validates", () => {
	assert.equal(DEFAULT_BACKGROUND.enabled, false);
	assert.deepEqual(parseBackground(structuredClone(DEFAULT_BACKGROUND)), DEFAULT_BACKGROUND);
	for (const patch of [
		{ opacity: 101 },
		{ panelOpacity: -1 },
		{ wallpaperBlur: 31 },
		{ glassBlur: 1.5 },
		{ fit: "stretch" },
		{ source: "javascript:alert(1)" },
	])
		assert.equal(parseBackground({ ...DEFAULT_BACKGROUND, ...patch }), undefined);
});
test("background URL validation rejects active, credentialed, oversized and mixed-content URLs", () => {
	assert.equal(normalizeImageUrl(" https://example.com/bg.mp4 "), "https://example.com/bg.mp4");
	assert.equal(normalizeImageUrl("http://example.com/bg.png", false), "http://example.com/bg.png");
	for (const raw of [
		"javascript:alert(1)",
		"data:image/png;base64,AA==",
		"file:///etc/passwd",
		"blob:https://example.com/id",
		"https://user:password@example.com/bg.png",
		`https://example.com/${"x".repeat(2048)}`,
	])
		assert.equal(normalizeImageUrl(raw), undefined);
	assert.equal(normalizeImageUrl("http://example.com/bg.png", true), undefined);
});
test("image and MP4 metadata validate without putting media bytes in preferences", () => {
	const url = { kind: "url", id: "clip", url: "https://example.com/clip.mp4", media: "video" };
	assert.ok(parseBackground({ ...DEFAULT_BACKGROUND, enabled: true, source: url }));
	assert.ok(
		parseBackground({
			...DEFAULT_BACKGROUND,
			source: { kind: "upload", id: "local-clip", name: "clip.mp4", mime: "video/mp4" },
		}),
	);
	assert.equal(
		parseBackground({ ...DEFAULT_BACKGROUND, source: { ...url, url: "https://u:p@example.com/bg.png" } }),
		undefined,
	);
	assert.equal(parseBackground({ ...DEFAULT_BACKGROUND, source: { ...url, media: "html" } }), undefined);
});
test("accepted file containers are sniffed, not trusted by filename", () => {
	assert.equal(backgroundMime(new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10])), "image/png");
	assert.equal(backgroundMime(new Uint8Array([255, 216, 255])), "image/jpeg");
	assert.equal(backgroundMime(new TextEncoder().encode("GIF89a000000")), "image/gif");
	assert.equal(backgroundMime(new TextEncoder().encode("RIFF0000WEBP")), "image/webp");
	assert.equal(backgroundMime(new TextEncoder().encode("0000ftypisom")), "video/mp4");
	assert.equal(backgroundMime(new TextEncoder().encode("0000ftypqt  ")), undefined);
	assert.equal(backgroundMime(new TextEncoder().encode("<svg onload=")), undefined);
	assert.equal(backgroundMime(new Uint8Array()), undefined);
});
test("mobile H5 cannot inherit a PC background, including desktop-mode iPad", () => {
	assert.equal(backgroundDesktopEligible("Mozilla/5.0 Macintosh", 0, true), true);
	assert.equal(backgroundDesktopEligible("Mozilla/5.0 Windows NT", 10, true), true);
	assert.equal(backgroundDesktopEligible("Mozilla/5.0 Macintosh", 0, false), false);
	assert.equal(backgroundDesktopEligible("Mozilla/5.0 iPhone", 5, true), false);
	assert.equal(backgroundDesktopEligible("Mozilla/5.0 Android", 5, true), false);
	assert.equal(backgroundDesktopEligible("Mozilla/5.0 Macintosh", 5, true), false);
});

test("requested background defaults match 16/22/22, 6px, 0px and cover", () => {
	assert.equal(DEFAULT_BACKGROUND.opacity, 16);
	assert.equal(DEFAULT_BACKGROUND.mask, 22);
	assert.equal(DEFAULT_BACKGROUND.panelOpacity, 22);
	assert.equal(DEFAULT_BACKGROUND.chromeOpacity, 22);
	assert.equal(DEFAULT_BACKGROUND.glassBlur, 6);
	assert.equal(DEFAULT_BACKGROUND.wallpaperBlur, 0);
	assert.equal(DEFAULT_BACKGROUND.fit, "cover");
});
test("adding desktop-shell opacity preserves old media and custom effects", () => {
	const legacy: Record<string, unknown> = {
		...DEFAULT_BACKGROUND,
		enabled: true,
		opacity: 47,
		panelOpacity: 83,
		source: { kind: "upload", id: "existing", name: "bg.mp4", mime: "video/mp4" },
	};
	delete legacy.chromeOpacity;
	const migrated = parseBackground(legacy);
	assert.ok(migrated);
	assert.equal(migrated.opacity, 47);
	assert.equal(migrated.panelOpacity, 83);
	assert.equal(migrated.chromeOpacity, 22);
	assert.deepEqual(migrated.source, legacy.source);
	assert.equal(parseBackground({ ...migrated, chromeOpacity: 101 }), undefined);
});
test("video validation resolves on metadata without waiting for a first decoded frame", async () => {
	let connected = false;
	let paused = false;
	const clip = {
		muted: false,
		playsInline: false,
		preload: "",
		src: "",
		tabIndex: 0,
		videoWidth: 1920,
		videoHeight: 1080,
		style: {} as Record<string, string>,
		onloadedmetadata: undefined as (() => void) | null | undefined,
		onloadeddata: undefined as (() => void) | null | undefined,
		onerror: undefined as (() => void) | null | undefined,
		setAttribute: () => undefined,
		removeAttribute: () => undefined,
		load: () => undefined,
		pause: () => {
			paused = true;
		},
		remove: () => {
			connected = false;
		},
	};
	const documentStub = {
		createElement: () => clip,
		addEventListener: () => undefined,
		removeEventListener: () => undefined,
		body: {
			append: () => {
				connected = true;
			},
		},
	};
	const old = Object.getOwnPropertyDescriptor(globalThis, "document");
	Object.defineProperty(globalThis, "document", { value: documentStub, configurable: true });
	try {
		const pending = validateBackgroundMedia("https://example.com/bg.mp4", true);
		assert.equal(connected, true);
		assert.equal(clip.muted, true);
		assert.equal(clip.preload, "metadata");
		assert.equal(typeof clip.onloadedmetadata, "function");
		clip.onloadedmetadata?.();
		await pending;
		assert.equal(connected, false);
		assert.equal(paused, true);
	} finally {
		if (old) Object.defineProperty(globalThis, "document", old);
		else Reflect.deleteProperty(globalThis, "document");
	}
});
