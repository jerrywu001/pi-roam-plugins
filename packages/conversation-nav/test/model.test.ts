import assert from "node:assert/strict";
import test from "node:test";
import type { EntryRecord } from "@earendil-works/pi-roam/v1/web";
import {
	complete,
	messagesOf,
	search,
	suggest,
	turnIndexAt,
	turnsOf,
	vocabulary,
	windowCapacity,
	windowTurns,
} from "../model.ts";

const messages = [
	{ id: 1, role: "user" as const, text: "帮我检查 git-push 只提交 git add 的部分", time: 1 },
	{ id: 2, role: "assistant" as const, text: "提交成功，已完成 git-push", time: 2 },
	{ id: 5, role: "user" as const, text: "导航插件需要 search icon 和自动联想搜索", time: 3 },
];
test("search supports Chinese and multi-term AND; user hits have priority", () => {
	assert.equal(search(messages, "git")[0]?.message.id, 1);
	assert.equal(search(messages, "导航 搜索").length, 1);
	assert.equal(search(messages, "Git ADD")[0]?.message.id, 1);
	assert.equal(search(messages, "不存在").length, 0);
	assert.equal(search(messages, "  ").length, 0);
});
test("autocomplete is corpus-derived and Tab replaces only the last token", () => {
	const words = vocabulary(messages);
	assert.ok(suggest(words, "se").some((s) => s.text === "search"));
	assert.equal(complete("导航 se", "search"), "导航 search");
	assert.equal(
		suggest(words, "search").some((s) => s.text === "search"),
		false,
	);
});
test("turn previews collect replies and preserve entry identities", () => {
	const turns = turnsOf(messages);
	assert.equal(turns.length, 2);
	assert.equal(turns[0]?.reply, messages[1]?.text);
	assert.equal(turns[1]?.id, 5);
});
const longTurns = turnsOf(
	Array.from({ length: 1000 }, (_, i) => ({ id: i * 10 + 1, role: "user", text: `轮次${i}`, time: i })),
);
test("dense timelines render only a contiguous local window, with no global sampling", () => {
	const window = windowTurns(longTurns, 7221, 30);
	assert.equal(window.length, 30);
	assert.ok(window.some((t) => t.id === 7221));
	assert.ok(!window.some((t) => t.id === 1 || t.id === 9991));
	for (let i = 1; i < window.length; i++) assert.equal(window[i]!.number, window[i - 1]!.number + 1);
});
test("window moves with scrolling and fills at both boundaries", () => {
	assert.equal(windowTurns(longTurns, 1, 30)[0]?.number, 1);
	assert.equal(windowTurns(longTurns, 9991, 30).at(-1)?.number, 1000);
	const before = windowTurns(longTurns, 5001, 30);
	const after = windowTurns(longTurns, 5101, 30);
	assert.equal(after[0]!.number - before[0]!.number, 10);
	assert.equal(windowTurns([], 1, 30).length, 0);
	assert.equal(windowTurns(longTurns.slice(0, 5), 1, 30).length, 5);
});
test("viewport retains visible turns and pads above and below", () => {
	const window = windowTurns(longTurns, 5001, 30, { first: 4981, last: 5039 });
	assert.ok(window.some((t) => t.id === 4981));
	assert.ok(window.some((t) => t.id === 5031));
	assert.equal(window.length, 30);
	assert.ok(window[0]!.id < 4981 && window.at(-1)!.id > 5031);
	assert.equal(turnIndexAt(longTurns, 5039), 503);
});
test("capacity respects configurable bounds and available height", () => {
	assert.equal(windowCapacity(900, 10, 20), 20);
	assert.equal(windowCapacity(200, 10, 40), 10);
	assert.ok(windowCapacity(480, 10, 40) > 10 && windowCapacity(480, 10, 40) < 40);
	assert.equal(windowCapacity(900, 20, 20), 20);
});
test("index excludes tool results, compaction, system prompts and thinking", () => {
	const entries = [
		{ id: 1, kind: "pi.user", model: [{ role: "user", content: "实际用户消息", timestamp: 1 }] },
		{ id: 2, kind: "pi.compaction", model: [{ role: "user", content: "内部摘要" }] },
		{
			id: 3,
			kind: "pi.assistant",
			model: [
				{
					role: "assistant",
					content: [
						{ type: "thinking", thinking: "内部推理" },
						{ type: "text", text: "可见回复" },
					],
					timestamp: 2,
				},
			],
		},
		{ id: 4, kind: "pi.tool-result", model: [{ role: "toolResult", content: [{ type: "text", text: "工具输出" }] }] },
	] as unknown as EntryRecord[];
	const out = messagesOf(entries);
	assert.deepEqual(
		out.map((m) => m.text),
		["实际用户消息", "可见回复"],
	);
});
test("empty corpus and regex-like search terms are literal and safe", () => {
	assert.deepEqual(search([], "[a-z]+"), []);
	assert.deepEqual(turnsOf([]), []);
	assert.equal(search([{ id: 1, role: "user", text: "查找 [a-z]+", time: 1 }], "[a-z]+").length, 1);
});

test("prompt history traverses chronological indices and returns to the unsent draft", async () => {
	const { moveHistory } = await import("../history-index.ts");
	assert.equal(moveHistory(123, null, "up"), 122);
	assert.equal(moveHistory(123, 122, "up"), 121);
	assert.equal(moveHistory(123, 121, "down"), 122);
	assert.equal(moveHistory(123, 122, "down"), null);
	assert.equal(moveHistory(123, 0, "up"), 0);
	assert.equal(moveHistory(0, null, "up"), null);
	assert.equal(moveHistory(123, null, "down"), null);
});
