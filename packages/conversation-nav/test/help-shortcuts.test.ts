import assert from "node:assert/strict";
import test from "node:test";
import { displayChord } from "../keybindings.ts";
import { panelDe, panelEn, panelZh } from "../panel-texts.ts";

for (const [locale, catalog] of Object.entries({ en: panelEn, zh: panelZh, de: panelDe })) {
	test(`${locale} help uses configured shortcuts instead of hardcoded defaults`, () => {
		const stash = displayChord("ctrl+shift+p", "MacIntel");
		const search = displayChord("ctrl+shift+f", "MacIntel");
		const line = displayChord("alt+u", "MacIntel");
		const word = displayChord("alt+w", "MacIntel");
		const yank = displayChord("alt+y", "MacIntel");
		assert.ok(catalog.helpStashBody(stash).includes("Control + Shift + P"));
		assert.ok(catalog.helpSearchBody(search).includes("Control + Shift + F"));
		const editing = catalog.helpEditingBody(line, word, yank);
		for (const key of [line, word, yank]) assert.ok(editing.includes(key));
		assert.ok(!catalog.helpStashBody(stash).includes("Ctrl+S"));
		assert.ok(!editing.includes("Ctrl+U"));
	});
}
test("help text changes when the active shortcut changes and preserves platform labeling", () => {
	const before = panelZh.helpStashBody(displayChord("ctrl+s", "MacIntel"));
	const after = panelZh.helpStashBody(displayChord("ctrl+shift+s", "Win32"));
	assert.ok(before.includes("Control + S"));
	assert.ok(after.includes("Ctrl + Shift + S"));
	assert.notEqual(before, after);
});
