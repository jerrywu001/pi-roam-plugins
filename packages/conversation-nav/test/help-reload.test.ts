import assert from "node:assert/strict";
import { test } from "node:test";
import { helpMatches } from "../help-model.ts";
import { RELOAD_CONFIRM_EVENT, requestPageReload } from "../reload-page.ts";

test("help searches titles and bodies, normalizes case/width and combines terms", () => {
	assert.equal(helpMatches("mp4", "视频", "请上传 MP4"), true);
	assert.equal(helpMatches("ＭＰ４ 刷新", "MP4 没反应", "旧策略需要刷新整个页面"), true);
	assert.equal(helpMatches("  ", "快捷键", "Control + F"), true);
	assert.equal(helpMatches("mp4 空间", "MP4", "保存到本地"), false);
	assert.equal(helpMatches("Ctrl+W", "输入框", "Control + W 删除前词"), true);
	assert.equal(helpMatches("mp4没反应", "MP4 上传没反应", "视频"), true);
	assert.equal(helpMatches("没反应", "MP4 上传没反应", "读取元信息"), true);
});
test("reload requests cannot reload the page directly, regardless of draft state", () => {
	const oldDocument = Object.getOwnPropertyDescriptor(globalThis, "document");
	const oldWindow = Object.getOwnPropertyDescriptor(globalThis, "window");
	const target = new EventTarget();
	const messages: string[] = [];
	let reloads = 0;
	target.addEventListener(RELOAD_CONFIRM_EVENT, (event) =>
		messages.push((event as CustomEvent<{ message: string }>).detail.message),
	);
	Object.defineProperty(globalThis, "document", { configurable: true, value: target });
	Object.defineProperty(globalThis, "window", {
		configurable: true,
		value: {
			location: {
				reload: () => {
					reloads++;
				},
			},
		},
	});
	try {
		requestPageReload("Confirm page reload");
		requestPageReload("Confirm again");
		assert.deepEqual(messages, ["Confirm page reload", "Confirm again"]);
		assert.equal(reloads, 0);
	} finally {
		if (oldDocument) Object.defineProperty(globalThis, "document", oldDocument);
		else Reflect.deleteProperty(globalThis, "document");
		if (oldWindow) Object.defineProperty(globalThis, "window", oldWindow);
		else Reflect.deleteProperty(globalThis, "window");
	}
});
