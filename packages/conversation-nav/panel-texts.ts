export const panelEn = {
	helpTitle: "Plugin help",
	helpIntro: "Expand a section to see how it works.",
	searchHistoryTitle: "Search history",
	searchHistoryHint:
		"Only searches where you selected a matching result are saved. Pick a term to fill the search field.",
	noSearchHistory: "No successful searches yet",
	noSearchHistoryHint: "Typing or choosing an autocomplete suggestion does not create a history entry.",
	startSearch: "Find something in this conversation",
	startSearchHint: "Enter a keyword. Use spaces to combine terms.",
	clearSearch: "Clear search text",
	useTerm: "Use term",
	helpNavigationTitle: "Timeline and moving window",
	helpNavigationBody:
		"One tick represents one user turn. The brighter tick marks your reading position. Hover stretches nearby ticks without changing the active turn.\nLong conversations use a contiguous window around the viewport, not global sampling. Settings control its minimum and maximum node counts. The window is held still while you hover so nodes cannot swap under the pointer.",
	helpPreviewTitle: "Preview and exact message jumps",
	helpPreviewBody:
		"Hover or focus a tick to preview the prompt, time and text reply. The preview is centered on that tick; it shifts only to avoid the screen edge.\nA click targets the message’s committed ID, including previously visited or unloaded messages. Once placed, it gets a two-second blue cue that disappears. Long messages are placed with their beginning visible.",
	helpSearchTitle: "Search and autocomplete",
	helpSearchBody: (
		keys: string,
	) => `The search icon or ${keys} opens the panel in the center of the conversation area. Search matches user prompts and Pi’s visible text replies. Space-separated terms must all match.
Use ↑/↓ to choose, Enter to jump, and Tab to complete a word. Suggestions come from words and identifiers in this conversation. At most 80 results are shown; earlier messages are indexed in pages.`,
	helpHistoryTitle: "Successful search history",
	helpHistoryBody:
		"The history icon opens a separate page. A term is saved only when you explicitly click or press Enter on a matching result. Empty searches, typing, failed searches and autocomplete picks are not recorded.\nPicking a saved term only fills the search field; it does not jump. The latest 40 distinct terms are kept per conversation in this browser.",
	helpBookmarksTitle: "Bookmarks",
	helpBookmarksBody:
		"Save a message using the bookmark icon in a preview or search result. The Bookmarks page filters to saved messages and supports searching them.\nBookmarks store message IDs, not copies of the text. They belong to this browser and conversation; they are not synced across devices.",
	helpPromptsTitle: "Recall earlier prompts",
	helpPromptsBody:
		"Enabled by default. Press ↑ in an empty composer to recall your latest prompt and show History n/m. Continue with ↑/↓ at the first or last line. Down after the newest entry or Esc returns to the draft.\nEditing a recalled prompt exits browsing. Nothing is sent automatically. Earlier prompts return as plain text, without reattaching their files. This feature can be disabled in settings.",
	helpStashTitle: "Stash a prompt",
	helpStashBody: (
		key: string,
	) => `The stash shortcut (${key}) keeps the current draft and clears the composer. After the next message is committed, the draft is restored. A failed send does not consume it.
If you already started another draft, it is not overwritten: restore manually to prepend the stashed text. A second stash never silently replaces the first. In-flight uploads must finish first. The stash is stored locally per person and conversation.`,
	helpEditingTitle: "Delete and restore once",
	helpEditingBody: (
		lineKey: string,
		wordKey: string,
		yankKey: string,
	) => `${lineKey} deletes the current logical line; ${wordKey} deletes the previous word. If text is selected, the selection is removed instead. Chinese words, code identifiers and rich chips use their editor boundaries.
${yankKey} restores the last shortcut deletion once, then clears that buffer. It cannot repeat-paste until another deletion. This is separate from the system clipboard. Uploading attachments are protected from these operations.`,
	helpKeysTitle: "Customize shortcuts",
	helpKeysBody:
		"In settings, click Change beside a shortcut, press a combination, then Save. Duplicate bindings are rejected. Use Control/Ctrl, Option/Alt or Command/Win with a key, or a function key. Defaults can be restored.\nMac labels say Control; Windows labels say Ctrl. Control is not Command. Browsers may reserve keys such as Windows Ctrl+W; choose another combination if it cannot be intercepted.",
	helpPrivacyTitle: "Scope, storage and accessibility",
	helpPrivacyBody:
		"This version adds navigation to the main conversation, not a separate timeline for subagent panes. Indexing uses only conversation data you may read. Tool output, hidden thinking and compaction summaries are excluded. No external search or model service receives the index.\nAccount settings follow your Pi account. Bookmarks, search terms and the stash use browser storage. The interface follows Pi’s language and theme. Reduced-motion mode avoids flashing, and narrow screens retain search and settings without the dense rail.",
};
export const panelZh = {
	helpTitle: "插件帮助",
	helpIntro: "点击条目展开查看，每次只展开一组。",
	searchHistoryTitle: "历史搜索词",
	searchHistoryHint: "只记录主动选择命中结果的成功搜索。点击历史词可回填搜索框。",
	noSearchHistory: "还没有成功搜索的记录",
	noSearchHistoryHint: "仅输入文字或点击联想词，不会自动记录。",
	startSearch: "查找这段会话中的内容",
	startSearchHint: "输入关键词搜索，多个词之间用空格分隔。",
	clearSearch: "清空搜索词",
	useTerm: "回填",
	helpNavigationTitle: "刻度导航与局部窗口",
	helpNavigationBody:
		"每条刻度对应一轮用户提问，较亮的刻度表示当前阅读位置。hover 时邻近刻度轻微伸展，移开后恢复原来的 active 状态。\n长会话使用当前可见位置附近的连续窗口，不是全局抽样。设置可调整最少和最多节点数，到两端由另一侧补齐；hover 期间固定窗口，避免节点在鼠标下换位。",
	helpPreviewTitle: "轮次预览与消息定位",
	helpPreviewBody:
		"hover 或键盘聚焦刻度，可查看提问、时间及文字回复摘要。浮层中心对齐该刻度中线，只有靠近屏幕边缘时避让。\n点击按消息的真实 ID 定位；访问过或尚未加载的消息也要先加载并定位稳定，再显示 2 秒蓝色提示。全程只提示蓝色底色，不添加边框或描边。很长的消息会保证开头可见。",
	helpSearchTitle: "搜索与自动联想",
	helpSearchBody: (
		keys: string,
	) => `点击搜索图标，或按 ${keys}，在会话区域居中打开搜索。可匹配用户提问和 Pi 的可见文字回复；多个词用空格组合时需要同时命中。
↑/↓ 选择结果，Enter 定位，Tab 补全最后一个词。联想来自当前会话的中英文词和代码标识符；最多展示前 80 个结果。历史消息会分批索引，索引过程中会提示。`,
	helpHistoryTitle: "成功搜索词历史",
	helpHistoryBody:
		"点击历史图标进入独立页面。只有主动点击命中结果、或按 Enter 选择命中结果后，才保存搜索词。空搜索、仅输入、无结果、点击联想词都不记录。\n点击历史词只回填并展示搜索结果，不直接跳转消息。按会话在此浏览器保存最近 40 个不同的搜索词，重复搜索会移到最前。",
	helpBookmarksTitle: "书签",
	helpBookmarksBody:
		"在轮次预览或搜索结果里点击书签，可收藏这条消息。书签页面只展示已收藏消息，也可继续输入关键词筛选。\n只保存消息 ID，不复制消息正文。书签按浏览器和会话隔离，不跨设备同步。",
	helpPromptsTitle: "↑ / ↓ 调用历史提示词",
	helpPromptsBody:
		"默认开启。空输入框按 ↑ 调出最近一次自己的提问，显示历史 n/m；在首行或末行按 ↑/↓ 切换。最新一条之后再按 ↓，或按 Esc，回到原草稿。\n编辑历史提示词后退出浏览模式，不自动发送。历史提问按纯文本恢复，不重新附加原来的文件。设置中可关闭此功能。",
	helpStashTitle: "暂存提示词",
	helpStashBody: (
		key: string,
	) => `${key} 暂存当前草稿并清空输入框，下一条消息成功进入会话后恢复；发送失败不会消耗暂存内容。
如果已经开始写另一份草稿，不会覆盖它：可手动恢复，暂存内容会放到现有草稿前面。再次暂存也不会静默覆盖上一份。附件上传完成后才能暂存。暂存内容在本地按用户和会话保存。`,
	helpEditingTitle: "快速删除与一次性恢复",
	helpEditingBody: (
		lineKey: string,
		wordKey: string,
		yankKey: string,
	) => `${lineKey} 删除光标所在的逻辑行，${wordKey} 删除前一个词；有选中文字时优先删除选区。中文词、代码标识符和富文本 chip 按编辑器边界处理。
${yankKey} 只恢复最近一次快捷键删除的内容一次，成功后清空缓冲，不能反复粘贴；下一次删除后才能再恢复。它不使用系统剪贴板，正在上传的附件不会被这些操作删除。`,
	helpKeysTitle: "自定义快捷键",
	helpKeysBody:
		"在设置里点快捷键右侧的“修改”，按下新组合键，再点“保存”。重复绑定会被拒绝，也可恢复默认值。组合键需包含 Control/Ctrl、Option/Alt、Command/Win，或使用功能键。\nMac 显示 Control，Windows 显示 Ctrl；Control 不等于 Command。Windows 浏览器可能保留 Ctrl+W 用于关闭标签页，无法拦截时请改用其他组合。",
	helpPrivacyTitle: "适用范围、存储与无障碍",
	helpPrivacyBody:
		"当前版本为主会话增加导航，不为子智能体面板单独增加时间轴。索引仅使用你有权读取的会话数据，不包含工具输出、隐藏思考或压缩摘要，不会发给外部搜索或模型服务。\n设置跟随 Pi 账号；书签、搜索词和暂存内容使用本地浏览器存储。界面跟随 Pi 的语言与明暗主题；开启减少动态效果时不闪烁，窄屏保留搜索与设置入口并收起密集刻度。",
};
export const panelDe = {
	helpTitle: "Plugin-Hilfe",
	helpIntro: "Einen Abschnitt aufklappen, um die Details zu lesen.",
	searchHistoryTitle: "Suchverlauf",
	searchHistoryHint:
		"Nur Suchen mit ausdrücklich ausgewähltem Treffer werden gespeichert. Einen Begriff zum Übernehmen wählen.",
	noSearchHistory: "Noch keine erfolgreichen Suchen",
	noSearchHistoryHint: "Tippen oder Ergänzungsvorschläge allein erzeugen keinen Eintrag.",
	startSearch: "In diesem Gespräch suchen",
	startSearchHint: "Suchbegriffe eingeben und mit Leerzeichen kombinieren.",
	clearSearch: "Suchtext leeren",
	useTerm: "Übernehmen",
	helpNavigationTitle: "Zeitleiste und lokales Fenster",
	helpNavigationBody:
		"Jeder Strich steht für eine Eingabe. Der hellere markiert die Leseposition. Beim Darüberfahren werden benachbarte Striche leicht länger.\nLange Gespräche zeigen ein zusammenhängendes Fenster um den sichtbaren Bereich. Minimum und Maximum sind einstellbar. Beim Darüberfahren bleibt das Fenster stehen, damit Ziele nicht unter dem Zeiger wechseln.",
	helpPreviewTitle: "Vorschau und Nachrichtenposition",
	helpPreviewBody:
		"Ein Strich zeigt beim Darüberfahren oder Fokussieren Eingabe, Zeit und Textantwort als Vorschau. Die Karte wird am Strich zentriert und nur an Bildschirmrändern verschoben.\nEin Klick lädt und positioniert die genaue Nachrichten-ID, auch bei früher besuchten Zielen. Ein blauer Hintergrundhinweis ohne Umrandung bleibt zwei Sekunden und verschwindet vollständig. Bei langen Nachrichten bleibt der Anfang sichtbar.",
	helpSearchTitle: "Suche und Ergänzung",
	helpSearchBody: (
		keys: string,
	) => `Das Suchsymbol oder ${keys} öffnet die Suche mittig im Gespräch. Gesucht wird in Eingaben und sichtbaren Pi-Antworten; durch Leerzeichen getrennte Begriffe müssen alle passen.
↑/↓ wählt, Enter öffnet, Tab ergänzt. Vorschläge stammen aus Wörtern und Bezeichnern im Gespräch. Höchstens 80 Treffer werden angezeigt; ältere Nachrichten werden seitenweise indexiert.`,
	helpHistoryTitle: "Erfolgreiche Suchbegriffe",
	helpHistoryBody:
		"Das Verlaufssymbol öffnet eine eigene Ansicht. Erst das Anklicken oder Auswählen eines Treffers mit Enter speichert einen Begriff. Tippen, erfolglose Suchen und Vorschläge werden nicht gespeichert.\nEin Verlaufseintrag füllt nur das Suchfeld. Die letzten 40 verschiedenen Begriffe bleiben pro Gespräch in diesem Browser.",
	helpBookmarksTitle: "Lesezeichen",
	helpBookmarksBody:
		"Nachrichten in Vorschau oder Suchergebnissen speichern. Die Lesezeichenansicht zeigt nur gespeicherte Nachrichten und lässt sich durchsuchen.\nGespeichert werden IDs, keine Textkopien. Lesezeichen gelten für diesen Browser und dieses Gespräch, nicht geräteübergreifend.",
	helpPromptsTitle: "Frühere Eingaben aufrufen",
	helpPromptsBody:
		"Standardmäßig aktiv. ↑ ruft im leeren Feld die letzte eigene Eingabe auf und zeigt Verlauf n/m. ↑/↓ wechseln in erster oder letzter Zeile. Nach der neuesten Eingabe führt ↓ oder Esc zum Entwurf zurück.\nBearbeiten beendet den Verlauf. Nichts wird automatisch gesendet; alte Eingaben werden als Text ohne erneute Dateianhänge übernommen. In Einstellungen abschaltbar.",
	helpStashTitle: "Eingaben zwischenlagern",
	helpStashBody: (
		key: string,
	) => `${key} lagert den Entwurf zwischen und leert das Feld. Nach der nächsten ins Gespräch übernommenen Nachricht wird er wiederhergestellt; ein fehlgeschlagenes Senden verbraucht ihn nicht.
Ein neuer Entwurf wird nicht überschrieben. Manuelles Wiederherstellen fügt den gelagerten Text davor ein. Eine zweite Zwischenlagerung überschreibt die erste nicht. Laufende Uploads müssen zuerst enden. Speicherung erfolgt lokal je Person und Gespräch.`,
	helpEditingTitle: "Löschen und einmal wiederherstellen",
	helpEditingBody: (
		lineKey: string,
		wordKey: string,
		yankKey: string,
	) => `${lineKey} löscht die logische Zeile, ${wordKey} das vorherige Wort. Eine Auswahl wird stattdessen gelöscht. Wörter, Code-Bezeichner und Chips werden an ihren Editorgrenzen behandelt.
${yankKey} stellt die letzte Tastenkürzel-Löschung genau einmal wieder her. Danach ist der Puffer leer, bis erneut gelöscht wird. Die Zwischenablage wird nicht verwendet; laufende Uploads sind geschützt.`,
	helpKeysTitle: "Tastenkürzel anpassen",
	helpKeysBody:
		"In Einstellungen auf Ändern klicken, eine Kombination drücken und speichern. Doppelte Belegungen werden abgewiesen; Standardwerte lassen sich wiederherstellen. Control/Strg, Option/Alt oder Command/Win beziehungsweise Funktionstasten sind möglich.\nMac zeigt Control, Windows Ctrl. Control ist nicht Command. Browser können etwa Strg+W zum Schließen reservieren; dann eine andere Kombination wählen.",
	helpPrivacyTitle: "Umfang, Speicherung und Bedienung",
	helpPrivacyBody:
		"Die Navigation gilt für das Hauptgespräch, nicht für eine eigene Zeitleiste in Unteragenten. Nur lesbare Nachrichten werden indexiert, keine Werkzeugausgaben, internen Gedanken oder Zusammenfassungen. Der Index geht an keinen externen Such- oder Modelldienst.\nEinstellungen folgen dem Pi-Konto. Lesezeichen, Suchbegriffe und Zwischenlagerung bleiben im Browser. Sprache und Theme folgen Pi; reduzierte Bewegung vermeidet Blinken, schmale Ansichten behalten Suche und Einstellungen ohne dichte Leiste.",
};
