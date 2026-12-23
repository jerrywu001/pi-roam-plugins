export type ScrollMetrics = { scrollTop: number; scrollHeight: number; clientHeight: number; reversed: boolean };
/** Column-reverse browsers report zero at the bottom and negative offsets above it. */
export function scrollEdges({ scrollTop, scrollHeight, clientHeight, reversed }: ScrollMetrics) {
	const maximum = Math.max(0, scrollHeight - clientHeight);
	const topTarget = reversed ? -maximum : 0;
	const bottomTarget = reversed ? 0 : maximum;
	const fromTop = Math.max(0, Math.min(maximum, scrollTop - topTarget));
	return { topTarget, bottomTarget, atTop: fromTop <= 4, atBottom: maximum - fromTop <= 4 };
}
