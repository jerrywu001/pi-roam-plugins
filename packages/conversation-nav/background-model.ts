import { bool, checkValue, int, lit, nul, obj, oneOf, type Static, str, union } from "@earendil-works/pi-roam/v1";

export const MAX_BACKGROUND_BYTES = 12 * 1024 * 1024;
export const MAX_BACKGROUND_VIDEO_BYTES = 100 * 1024 * 1024;
export const MAX_BACKGROUND_PIXELS = 32_000_000;
const Source = union([
	nul(),
	obj({
		kind: lit("upload"),
		id: str({ min: 1, max: 80 }),
		name: str({ max: 256 }),
		mime: oneOf("image/jpeg", "image/png", "image/webp", "image/gif", "video/mp4"),
	}),
	obj({
		kind: lit("url"),
		id: str({ min: 1, max: 80 }),
		url: str({ min: 1, max: 2048 }),
		media: oneOf("image", "video"),
	}),
]);
export const BackgroundSchema = obj({
	enabled: bool(),
	motion: bool(),
	source: Source,
	opacity: int({ min: 0, max: 100 }),
	mask: int({ min: 0, max: 100 }),
	panelOpacity: int({ min: 0, max: 100 }),
	chromeOpacity: int({ min: 0, max: 100 }),
	glassBlur: int({ min: 0, max: 30 }),
	wallpaperBlur: int({ min: 0, max: 30 }),
	fit: oneOf("cover", "contain"),
});
export type BackgroundSettings = Static<typeof BackgroundSchema>;
export type BackgroundSource = BackgroundSettings["source"];
export const DEFAULT_BACKGROUND: BackgroundSettings = {
	enabled: false,
	motion: true,
	source: null,
	opacity: 16,
	mask: 22,
	panelOpacity: 22,
	chromeOpacity: 22,
	glassBlur: 6,
	wallpaperBlur: 0,
	fit: "cover",
};
export function normalizeImageUrl(raw: string, securePage = false): string | undefined {
	try {
		const url = new URL(raw.trim());
		if (
			!["http:", "https:"].includes(url.protocol) ||
			url.username ||
			url.password ||
			url.href.length > 2048 ||
			(securePage && url.protocol !== "https:")
		)
			return;
		return url.href;
	} catch {
		return;
	}
}
export function parseBackground(value: unknown): BackgroundSettings | undefined {
	// Additive migration: preserve the selected media and every existing effect.
	const candidate =
		typeof value === "object" && value !== null && !Array.isArray(value) && !("chromeOpacity" in value)
			? { ...value, chromeOpacity: DEFAULT_BACKGROUND.chromeOpacity }
			: value;
	if (checkValue(BackgroundSchema, candidate) !== undefined) return;
	const settings = candidate as BackgroundSettings;
	if (settings.source?.kind === "url" && !normalizeImageUrl(settings.source.url)) return;
	return settings;
}
/** Sniff raster/MP4 headers, then validate with browser decoding. Never trust the file extension. */
export function backgroundMime(
	bytes: Uint8Array,
): "image/jpeg" | "image/png" | "image/webp" | "image/gif" | "video/mp4" | undefined {
	if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "image/jpeg";
	if ([137, 80, 78, 71, 13, 10, 26, 10].every((byte, index) => bytes[index] === byte)) return "image/png";
	const ascii = String.fromCharCode(...bytes.slice(0, 12));
	if (ascii.startsWith("GIF87a") || ascii.startsWith("GIF89a")) return "image/gif";
	if (ascii.startsWith("RIFF") && ascii.slice(8, 12) === "WEBP") return "image/webp";
	if (ascii.slice(4, 8) === "ftyp" && ascii.slice(8, 12) !== "qt  ") return "video/mp4";
}

export function backgroundDesktopEligible(userAgent: string, maxTouchPoints: number, desktopLayout: boolean): boolean {
	const mobile = /Android|iPhone|iPad|iPod/i.test(userAgent) || (/Macintosh/i.test(userAgent) && maxTouchPoints > 1);
	return desktopLayout && !mobile;
}
