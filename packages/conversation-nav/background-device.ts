import { useEffect, useState } from "react";
import { backgroundDesktopEligible } from "./background-model.ts";

// Desktop is intentionally opt-in by capability and layout; mobile H5 never loads the media.
const DESKTOP_QUERY = "(min-width: 800px) and (any-hover: hover) and (any-pointer: fine)";
function desktop() {
	if (typeof window === "undefined") return false;
	return backgroundDesktopEligible(
		navigator.userAgent,
		navigator.maxTouchPoints,
		window.matchMedia(DESKTOP_QUERY).matches,
	);
}
export function useDesktopBackground() {
	const [supported, setSupported] = useState(desktop);
	useEffect(() => {
		const query = window.matchMedia(DESKTOP_QUERY);
		const changed = () => setSupported(desktop());
		query.addEventListener("change", changed);
		changed();
		return () => query.removeEventListener("change", changed);
	}, []);
	return supported;
}
