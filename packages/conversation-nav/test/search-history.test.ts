import assert from "node:assert/strict";
import test from "node:test";
import { displayChord, isMacPlatform } from "../keybindings.ts";
import { rememberSearch } from "../search-history.ts";

test("search history never records typing, unsuccessful searches or empty queries", () => {
	const original = [{ query: "saved", at: 1 }];
	assert.equal(rememberSearch(original, "typed only", false, 2), original);
	assert.equal(rememberSearch(original, "   ", true, 2), original);
	assert.equal(rememberSearch(original, "x".repeat(201), true, 2), original);
});
test("explicit successful result selection records a cleaned query", () => {
	assert.deepEqual(rememberSearch([], "  code   search  ", true, 5), [{ query: "code search", at: 5 }]);
});
test("successful history is deduplicated case-insensitively and newest first", () => {
	const history = [
		{ query: "alpha", at: 1 },
		{ query: "Beta", at: 2 },
	];
	assert.deepEqual(rememberSearch(history, "BETA", true, 3), [
		{ query: "BETA", at: 3 },
		{ query: "alpha", at: 1 },
	]);
	assert.equal(
		rememberSearch(
			Array.from({ length: 40 }, (_, i) => ({ query: `term ${i}`, at: i })),
			"new",
			true,
			50,
		).length,
		40,
	);
});
test("Mac uses Control labels while Windows uses Ctrl; actual bindings do not change", () => {
	assert.equal(displayChord("ctrl+s", "MacIntel"), "Control + S");
	assert.equal(displayChord("ctrl+f", "Win32"), "Ctrl + F");
	assert.equal(displayChord("meta+k", "MacIntel"), "Command + K");
	assert.equal(isMacPlatform("MacIntel"), true);
	assert.equal(isMacPlatform("Win32"), false);
});
