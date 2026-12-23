export const helpUpdatesEn = {
	sidebarSettings: "Conversation navigation settings",
	backgroundReloadConfirmAction: "Confirm reload",
	backgroundReloadInProgress: "Reloading…",
	helpSettingsEntryTitle: "Open settings without a conversation",
	helpSettingsEntryBody:
		"In the Coding sidebar, use Conversation navigation settings below Search, even on its start screen without an open conversation. Expand a collapsed sidebar first. The existing in-conversation button remains available. From other apps, use the account menu → Conversation navigation. General settings are available on mobile; background controls stay desktop-only.",
	helpSearchLabel: "Search help questions",
	helpSearchPlaceholder: "Search questions…",
	helpSearchClear: "Clear help search",
	helpSearchEmpty: "No matching help. Try a shorter keyword such as MP4, reload or shortcuts.",
	backgroundReloadHint: "Reload the entire page to apply updated media permissions",
	backgroundReloadConfirm: "Reload the entire page? Unsent drafts or unsaved settings may be lost.",
	backgroundPolicyTitle: "Page reload required",
	helpRefreshTitle: "Reloading the page and applying plugin changes",
	helpRefreshBody:
		"The reload icon in the upper-right of the conversation reloads the entire document. Every reload requires a second, explicit confirmation, even without a draft. Cancel is focused by default; there is no bypass option. Sent messages and saved browser backgrounds are not deleted.\nApplying plugin changes or reopening settings only updates code and UI. It cannot replace the security policy of an already-open document. If the orange warning says the page uses an old media policy, reload the page, then select the media again. The warning pulses briefly; reduced-motion mode keeps it still.",
	helpVideoTroubleTitle: "MP4 upload has no effect or does not play",
	helpVideoTroubleBody:
		"Check the message above the preview first. ‘Old media policy’ means a full page reload is required, not another plugin apply. ‘Checking media’ reads image data or video metadata; ‘Video loaded’ means the file has been saved, not that playback is guaranteed.\nMP4 uploads are limited to 100 MB. Browser codec support applies; short H.264 MP4 clips are recommended. Video and its settings preview are muted and loop automatically. The preview pauses when its tab is inactive or the dialog closes. If autoplay is blocked, click Start playback; enable Play video background first. Hidden pages pause, and reduced-motion mode keeps the video still. Invalid or unreadable files show an explicit reason and do not replace the current media.",
	helpStorageTitle: "Replacement, disk space and clearing backgrounds",
	helpStorageBody:
		"Local uploads use browser IndexedDB. Each successful upload atomically replaces the previous cached file and removes old orphaned copies for this account’s PC background. No persistent version history is kept. Failed storage transactions preserve the old file; canceled replacements roll back when still current.\nClear background removes all local background copies for this account’s PC scope. Disable only stops the effect and preserves the current file. Neither action deletes the original file on your computer. Remote links use the browser’s own network cache. Background files and settings are not chat attachments and do not automatically sync between devices.",
	helpBackgroundBody:
		"Settings → Background accepts local JPG, PNG, WebP, GIF up to 12 MB, MP4 up to 100 MB, or a direct HTTP(S) image/video link. Uploaded SVG is not accepted. Preview and validation errors appear above the preview.\nBackground controls are desktop-only. Non-desktop devices hide the entire Background tab and load no background media or effects. PC settings are separately scoped; any future mobile implementation must use independent settings.\nDefault effects: media 16%, mask 22%, cards/composer 22%, sidebar/header/tabs 22%, glass blur 6 px, wallpaper blur 0 px, Cover. Reset effects applies these defaults without clearing the media. Existing custom values are retained. The shell opacity is separate from cards and the composer, and menus, listboxes, dialogs and the search/settings panels remain opaque. Clear or disable restores the original interface.",
	backgroundLocalHint:
		"Each upload replaces the previous cached file; only the current PC background is retained. Media and effects stay in this browser, separate from chat attachments and original files, with no automatic device sync.",
};
export const helpUpdatesZh = {
	sidebarSettings: "会话导航设置",
	backgroundReloadConfirmAction: "确认刷新",
	backgroundReloadInProgress: "正在刷新…",
	helpSettingsEntryTitle: "不打开会话，如何进入设置",
	helpSettingsEntryBody:
		"在 Coding 左侧栏“搜索”下面点击“会话导航设置”，即使停在开始页面、未打开任何会话也能直接进入；侧栏收起时先展开。原会话内的设置按钮继续保留。其他应用也可从账户菜单 → 会话导航进入。手机可使用常规设置，背景页签仍仅在桌面端显示。",
	helpSearchLabel: "搜索帮助问题",
	helpSearchPlaceholder: "搜索问题…",
	helpSearchClear: "清除帮助搜索",
	helpSearchEmpty: "没有匹配的问题，可以试试“MP4”“刷新”“快捷键”等较短关键词。",
	backgroundReloadHint: "重新加载整个页面，使更新后的媒体权限生效",
	backgroundReloadConfirm: "确认重新加载整个页面？未发送草稿或未保存设置可能丢失。",
	backgroundPolicyTitle: "需要刷新页面",
	helpRefreshTitle: "刷新页面与应用插件更改",
	helpRefreshBody:
		"会话区域右上角的刷新图标会重新加载整个页面。每次都必须二次确认，没有草稿也一样；默认聚焦“取消”，没有跳过选项。不会删除已发送消息和已保存的本地背景。\n“应用插件更改”或重新打开设置，只会更新代码和界面，无法替换已打开页面的媒体安全策略。看到橘色“旧媒体安全策略”提示时，需要刷新整个页面，再重新选择媒体。警示出现时短暂闪烁，开启系统减少动态效果时保持静态。",
	helpVideoTroubleTitle: "MP4 上传没反应 / 没有效果 / 无法播放",
	helpVideoTroubleBody:
		"先看预览上方的提示。“旧媒体安全策略”表示需要刷新整个页面，不是再次应用插件更改。“正在检查媒体”会读取图片或视频元信息；“视频已载入”表示文件已保存，不代表已经开始播放。\nMP4 最大 100 MB，编码必须由浏览器支持，推荐较短的 H.264 MP4。视频与设置中的预览都会默认静音、自动循环。离开背景页签或关闭弹窗时，预览会暂停；如果未自动播放，请先开启“播放视频背景”，再点“开始播放”。页面隐藏时暂停，系统减少动态效果开启时保持静止画面。文件格式、读取、容量或播放失败会显示具体原因，不应只表现为没有变化。",
	helpStorageTitle: "替换背景、磁盘占用与清除",
	helpStorageBody:
		"本地上传保存在浏览器 IndexedDB。每次成功上传会在同一事务中替换原文件，并删除该账号 PC 背景的旧残留，只保留当前一份，不保留历史版本。存储事务失败保留旧文件；取消替换时，如新文件仍是当前记录，会回滚。\n“清除背景”删除本账号 PC 背景的全部本地缓存；“停用背景”只关闭效果，保留当前文件。都不会删除电脑上的原始文件。外链的网络缓存由浏览器管理。媒体和效果不是聊天附件，不会自动跨设备同步。",
	helpBackgroundBody:
		"在“设置 → 背景”上传 JPG、PNG、WebP、GIF（最大 12 MB）或 MP4（最大 100 MB），也可使用 HTTP(S) 图片 / 视频直链。上传不接受 SVG。预览和失败原因显示在预览区上方。\n背景仅 PC 桌面生效。非桌面端直接隐藏整个背景页签，不加载图片、视频、透明或模糊效果。PC 配置独立保存，后续移动端如实现，必须使用另一组设置。\n默认效果：媒体 16%、遮罩 22%、卡片与输入框 22%、侧栏 / 顶栏 / Tab 22%、毛玻璃 6px、壁纸模糊 0px、铺满。点击“恢复默认效果”应用这组值，但不清除媒体；已有自定义参数不强制覆盖。侧栏、顶栏与会话 Tab 的透明度独立于卡片和输入框，软件下拉菜单、选择列表、对话框及搜索与设置弹窗均保持实色。清除或停用会恢复原界面。",
	backgroundLocalHint:
		"每次上传直接替换旧缓存，仅保留当前一份 PC 背景。媒体和效果只在本浏览器保存，不是聊天附件，不影响原始文件，也不自动跨设备同步。",
};
export const helpUpdatesDe = {
	sidebarSettings: "Gesprächsnavigation einstellen",
	backgroundReloadConfirmAction: "Neuladen bestätigen",
	backgroundReloadInProgress: "Wird neu geladen…",
	helpSettingsEntryTitle: "Einstellungen ohne offenes Gespräch",
	helpSettingsEntryBody:
		"In der Coding-Seitenleiste unter Suche Gesprächsnavigation einstellen wählen, auch auf der Startseite ohne Gespräch. Eine eingeklappte Leiste zuerst aufklappen. Der bisherige Gesprächsbutton bleibt. In anderen Apps führt das Kontomenü zur Gesprächsnavigation. Allgemeine Einstellungen sind mobil verfügbar; Hintergrundoptionen nur am Desktop.",
	helpSearchLabel: "Hilfethemen suchen",
	helpSearchPlaceholder: "Fragen suchen…",
	helpSearchClear: "Hilfesuche leeren",
	helpSearchEmpty: "Kein Treffer. Kürzere Begriffe wie MP4, neu laden oder Tastenkürzel versuchen.",
	backgroundReloadHint: "Die gesamte Seite mit aktualisierten Medienrechten neu laden",
	backgroundReloadConfirm:
		"Die gesamte Seite neu laden? Ungesendete Entwürfe oder ungespeicherte Einstellungen könnten verloren gehen.",
	backgroundPolicyTitle: "Seite muss neu geladen werden",
	helpRefreshTitle: "Seite neu laden oder Plugin-Änderungen anwenden",
	helpRefreshBody:
		"Das Neuladen-Symbol rechts oben im Gespräch lädt das gesamte Dokument neu. Jedes Neuladen erfordert eine zweite Bestätigung, auch ohne Entwurf. Abbrechen ist vorausgewählt; keine Ausnahmeoption. Gesendete Nachrichten und gespeicherte Hintergründe bleiben erhalten.\nPlugin-Änderungen aktualisieren nur Code und Oberfläche, nicht die Sicherheitsrichtlinie eines bereits geöffneten Dokuments. Bei der orangefarbenen Warnung zur alten Medienrichtlinie die Seite neu laden und das Medium erneut wählen. Die Warnung blinkt kurz; bei reduzierter Bewegung bleibt sie statisch.",
	helpVideoTroubleTitle: "MP4-Upload ohne Wirkung oder Wiedergabe",
	helpVideoTroubleBody:
		"Zuerst den Hinweis über der Vorschau prüfen. Eine alte Medienrichtlinie erfordert ein vollständiges Neuladen. Beim Prüfen werden Bilddaten oder Video-Metadaten gelesen. „Video geladen“ bestätigt die Speicherung, nicht die Wiedergabe.\nMP4 bis 100 MB; der Browser muss den Codec unterstützen. Kurze H.264-MP4-Clips werden empfohlen. Video und Vorschau laufen automatisch stumm in Schleife. Die Vorschau pausiert bei ausgeblendetem Tab oder geschlossenem Dialog. Bei blockiertem Autoplay erst Videohintergrund aktivieren, dann Wiedergabe starten. Ausgeblendete Seiten pausieren; reduzierte Bewegung hält das Video still. Fehler nennen den Grund.",
	helpStorageTitle: "Ersetzen, Speicherplatz und Entfernen",
	helpStorageBody:
		"Uploads liegen in Browser-IndexedDB. Ein erfolgreicher Upload ersetzt die alte Datei atomar und entfernt verwaiste PC-Hintergründe dieses Kontos. Es bleibt eine Datei, ohne Versionsarchiv. Fehlgeschlagene Transaktionen behalten die alte Datei; abgebrochene Ersetzungen werden zurückgesetzt, sofern noch aktuell.\nEntfernen löscht alle lokalen PC-Hintergrundkopien dieses Kontos. Deaktivieren erhält die Datei und schaltet nur Effekte aus. Originaldateien werden nie gelöscht. Externe Links nutzen den Browser-Netzwerkcache. Keine Chat-Anhänge oder automatische Gerätesynchronisierung.",
	helpBackgroundBody:
		"Einstellungen → Hintergrund nimmt JPG, PNG, WebP, GIF bis 12 MB, MP4 bis 100 MB oder direkte HTTP(S)-Links an. Keine SVG-Uploads. Fehler stehen über der Vorschau.\nNur Desktop: Andere Geräte sehen keinen Hintergrund-Tab und laden weder Medien noch Effekte. PC-Einstellungen sind separat; eine spätere Mobilversion benötigt eigene Einstellungen.\nStandard: Medium 16 %, Maske 22 %, Karten/Eingabe 22 %, Seiten-/Kopf-/Tableiste 22 %, Glasunschärfe 6 px, Hintergrundunschärfe 0 px, Ausfüllen. Effekte zurücksetzen behält das Medium; eigene Werte bleiben sonst erhalten. Leisten und Karten haben getrennte Deckkraft. Such- und Einstellungsdialoge bleiben deckend. Entfernen oder Deaktivieren stellt das Original wieder her.",
	backgroundLocalHint:
		"Jeder Upload ersetzt die alte Cache-Datei; ein PC-Hintergrund bleibt erhalten. Medien und Effekte bleiben lokal, sind keine Chat-Anhänge, löschen keine Originale und synchronisieren nicht automatisch.",
};
