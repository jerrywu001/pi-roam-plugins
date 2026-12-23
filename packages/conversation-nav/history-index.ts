import { useMemo, useSyncExternalStore } from "react";
import type { Message } from "./model.ts";

const EMPTY: readonly Message[] = [];
type Index = {
	read(): readonly Message[];
	publish(value: readonly Message[]): void;
	subscribe(listener: () => void): () => void;
};
const indexes = new Map<string, Index>();
export function historyIndex(key: string): Index {
	let index = indexes.get(key);
	if (!index) {
		let messages = EMPTY;
		const listeners = new Set<() => void>();
		index = {
			read: () => messages,
			publish: (value) => {
				if (value === messages) return;
				messages = value;
				for (const f of listeners) f();
			},
			subscribe: (listener) => {
				listeners.add(listener);
				return () => {
					listeners.delete(listener);
				};
			},
		};
		indexes.set(key, index);
	}
	return index;
}
export function useIndexedMessages(key: string): readonly Message[] {
	const index = useMemo(() => historyIndex(key), [key]);
	return useSyncExternalStore(index.subscribe, index.read, index.read);
}
/** Null is the unsent draft; message indices are chronological and zero-based. */
export function moveHistory(total: number, index: number | null, direction: "up" | "down"): number | null {
	if (!total) return null;
	if (index === null) return direction === "up" ? total - 1 : null;
	return direction === "up" ? Math.max(0, index - 1) : index + 1 >= total ? null : index + 1;
}
