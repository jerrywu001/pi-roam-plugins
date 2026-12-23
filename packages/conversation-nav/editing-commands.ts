import type { Command } from "@earendil-works/pi-roam/v1/web";
import { messages } from "./messages.ts";
import { conversationNavPlugin } from "./plugin.ts";

export const StashPrompt: Command = {
	id: conversationNavPlugin.id("stash-prompt"),
	title: messages.message("stashCommand"),
	keys: ["ctrl+s"],
};
export const DeleteLine: Command = {
	id: conversationNavPlugin.id("delete-line"),
	title: messages.message("deleteLineCommand"),
	keys: ["ctrl+u"],
	repeats: true,
};
export const DeleteWord: Command = {
	id: conversationNavPlugin.id("delete-word"),
	title: messages.message("deleteWordCommand"),
	keys: ["ctrl+w"],
	repeats: true,
};
export const YankDeleted: Command = {
	id: conversationNavPlugin.id("yank-deleted"),
	title: messages.message("yankCommand"),
	keys: ["ctrl+y"],
};
export const EditingCommands = [StashPrompt, DeleteLine, DeleteWord, YankDeleted] as const;
