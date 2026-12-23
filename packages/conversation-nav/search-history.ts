import { arr, checkValue, int, obj, type Static, str } from "@earendil-works/pi-roam/v1";
import { plugin, useMe, usePageSlot } from "@earendil-works/pi-roam/v1/web";
import { normalized } from "./model.ts";

const Term = obj({ query: str({ min: 1, max: 200 }), at: int({ min: 0 }) });
const Terms = arr(Term);
export type SearchTerm = Static<typeof Term>;
const web = plugin("wuchao.conversation-nav");
const SearchHistory = web.pageSlot<readonly SearchTerm[]>("search-history", {
	initial: [],
	stored: {
		version: 1,
		parse: (value) => (checkValue(Terms, value) === undefined ? (value as SearchTerm[]).slice(0, 40) : undefined),
	},
});
/** Call only after the person explicitly selects a matching result; never on input, autocomplete or a history pick. */
export function rememberSearch(
	history: readonly SearchTerm[],
	query: string,
	successful: boolean,
	at = Date.now(),
): readonly SearchTerm[] {
	const cleaned = query.trim().replace(/\s+/gu, " ");
	if (!successful || !cleaned || cleaned.length > 200) return history;
	const key = normalized(cleaned);
	return [{ query: cleaned, at }, ...history.filter((term) => normalized(term.query) !== key)].slice(0, 40);
}
export function useSearchHistory(conversation: string) {
	const me = useMe();
	return usePageSlot(SearchHistory, `${me?.kind === "person" ? me.person : "unknown"}:${conversation}`);
}
