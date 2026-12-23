import { inputAuthor, saidParts } from "@earendil-works/pi-roam/v1/harness";
import { ChatEntry } from "@earendil-works/pi-roam/v1/sessions";
import type { EntryRecord } from "@earendil-works/pi-roam/v1/web";

export type Message = { id: number; role: "user" | "assistant"; text: string; time: number; person?: string };
export type Turn = { id: number; number: number; text: string; reply: string; time: number };
export type Hit = { message: Message; score: number; snippet: string };

type Part = { type: string; text?: string };
function textOf(content: unknown): string {
	if (typeof content === "string") return content;
	if (!Array.isArray(content)) return "";
	return (content as Part[])
		.filter((p) => p.type === "text" && typeof p.text === "string")
		.map((p) => p.text)
		.join("\n");
}

/** Index only what the transcript presents as messages, never tool output or hidden thinking. */
export function messagesOf(entries: readonly EntryRecord[]): Message[] {
	const out: Message[] = [];
	for (const entry of entries) {
		if (ChatEntry.is(entry)) {
			out.push({
				id: entry.id,
				role: "user",
				text: textOf(entry.data.said),
				time: entry.data.sentAt,
				person: entry.data.author.person,
			});
			continue;
		}
		const author = inputAuthor(entry);
		if (author !== undefined && author.kind !== "person") continue;
		const message = entry.model?.[0];
		if (!message || (message.role !== "user" && message.role !== "assistant")) continue;
		if (author === undefined && entry.kind !== "pi.user" && entry.kind !== "pi.assistant") continue;
		let content: unknown = message.content;
		if (author !== undefined && Array.isArray(content)) content = saidParts(content, entry);
		const text = textOf(content).trim();
		if (text)
			out.push({
				id: entry.id,
				role: message.role,
				text,
				time: message.timestamp ?? 0,
				...(author?.kind === "person" ? { person: author.person } : {}),
			});
	}
	return out.sort((a, b) => a.id - b.id);
}

export function turnsOf(messages: readonly Message[]): Turn[] {
	const turns: Turn[] = [];
	for (const m of messages) {
		if (m.role === "user") turns.push({ id: m.id, number: turns.length + 1, text: m.text, reply: "", time: m.time });
		else if (turns.length) {
			const last = turns[turns.length - 1]!;
			last.reply += `${last.reply ? "\n" : ""}${m.text}`;
		}
	}
	return turns;
}

export function normalized(text: string): string {
	return text.normalize("NFKC").toLocaleLowerCase();
}
export function termsOf(query: string): string[] {
	return normalized(query).trim().split(/\s+/u).filter(Boolean).slice(0, 12);
}

export function search(messages: readonly Message[], query: string): Hit[] {
	const terms = termsOf(query);
	if (!terms.length) return [];
	const hits: Hit[] = [];
	for (const message of messages) {
		const body = normalized(message.text);
		if (!terms.every((term) => body.includes(term))) continue;
		const at = Math.min(...terms.map((term) => body.indexOf(term)));
		const start = Math.max(0, at - 42);
		const snippet = `${start ? "…" : ""}${message.text.slice(start, start + 180).replace(/\s+/gu, " ")}${message.text.length > start + 180 ? "…" : ""}`;
		const score =
			(message.role === "user" ? 20 : 0) + (at < 80 ? 15 : 0) + (body.includes(normalized(query).trim()) ? 30 : 0);
		hits.push({ message, snippet, score });
	}
	return hits.sort((a, b) => b.score - a.score || b.message.id - a.message.id);
}

export type Suggestion = { text: string; count: number };
export function vocabulary(messages: readonly Message[]): Suggestion[] {
	const counts = new Map<string, { text: string; count: number }>();
	const segmenter = new Intl.Segmenter("zh", { granularity: "word" });
	for (const m of messages) {
		const words = new Set<string>();
		const candidates = [...m.text.matchAll(/[a-zA-Z][a-zA-Z\d_./-]{1,47}/g)].map((m) => m[0]);
		for (const p of segmenter.segment(m.text))
			if (p.isWordLike && p.segment.length >= 2 && p.segment.length <= 24) candidates.push(p.segment);
		for (const word of candidates) {
			const key = normalized(word);
			if (words.has(key) || STOP.has(key)) continue;
			words.add(key);
			const old = counts.get(key);
			counts.set(key, { text: old?.text ?? word, count: (old?.count ?? 0) + 1 });
		}
	}
	return [...counts.values()].sort((a, b) => b.count - a.count || a.text.localeCompare(b.text));
}
const STOP = new Set([
	"the",
	"this",
	"that",
	"with",
	"from",
	"have",
	"will",
	"and",
	"for",
	"you",
	"your",
	"are",
	"not",
	"可以",
	"一个",
	"这个",
	"我们",
	"需要",
	"然后",
	"进行",
	"已经",
	"如果",
	"没有",
	"使用",
	"是否",
	"什么",
	"这样",
	"就是",
	"还有",
]);
export function suggest(words: readonly Suggestion[], query: string): Suggestion[] {
	const prefix = termsOf(query).at(-1);
	if (!prefix) return words.slice(0, 5);
	return words.filter((w) => normalized(w.text).startsWith(prefix) && normalized(w.text) !== prefix).slice(0, 5);
}
export function complete(query: string, suggestion: string): string {
	return query.replace(/\S*$/u, suggestion);
}
/** Last turn at or before an entry, using sorted identities rather than DOM position. */
export function turnIndexAt(turns: readonly Turn[], entry: number): number {
	let lo = 0,
		hi = turns.length;
	while (lo < hi) {
		const mid = (lo + hi) >>> 1;
		if (turns[mid]!.id <= entry) lo = mid + 1;
		else hi = mid;
	}
	return Math.max(0, lo - 1);
}
export function windowCapacity(height: number, minimum: number, maximum: number): number {
	const min = Math.max(3, Math.min(120, Math.trunc(minimum)));
	const max = Math.max(min, Math.min(120, Math.trunc(maximum)));
	return Math.max(min, Math.min(max, Math.floor((Math.min(560, height - 48) - 64) / 12)));
}
/** A contiguous, viewport-aware window. No sampling; no off-window node is rendered. */
export function windowTurns(
	turns: readonly Turn[],
	active: number,
	capacity: number,
	viewport?: { first: number; last: number },
): Turn[] {
	if (!turns.length) return [];
	const count = Math.max(1, Math.min(turns.length, Math.trunc(capacity)));
	const current = active ? turnIndexAt(turns, active) : turns.length - 1;
	let left = viewport ? turnIndexAt(turns, viewport.first) : current;
	let right = viewport ? turnIndexAt(turns, viewport.last) : current;
	if (current < left || current > right || right < left) left = right = current;
	const span = right - left + 1;
	const proposed = span > count ? current - Math.floor((count - 1) / 2) : left - Math.floor((count - span) / 2);
	const start = Math.max(0, Math.min(turns.length - count, proposed));
	return turns.slice(start, start + count);
}
