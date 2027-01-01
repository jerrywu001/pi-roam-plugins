import { bool, int, obj, str } from "@earendil-works/pi-roam/v1";
import { conversationNavPlugin } from "./plugin.ts";

export type NavigationSettings = { minimum: number; maximum: number };
export const DEFAULT_SETTINGS: NavigationSettings = { minimum: 10, maximum: 40 };
export type EditingBindings = { stash: string; line: string; word: string; yank: string; search: string };
export const DEFAULT_BINDINGS: EditingBindings = {
	stash: "ctrl+s",
	line: "ctrl+u",
	word: "ctrl+w",
	yank: "ctrl+y",
	search: "ctrl+f",
};
export const EditingBindingsPreference = conversationNavPlugin.preference<EditingBindings>("editing-bindings", {
	version: 1,
	schema: obj({
		stash: str({ max: 80 }),
		line: str({ max: 80 }),
		word: str({ max: 80 }),
		yank: str({ max: 80 }),
		search: str({ max: 80 }),
	}),
	default: DEFAULT_BINDINGS,
});
export const NavigationPreference = conversationNavPlugin.preference<NavigationSettings>("navigation", {
	version: 1,
	schema: obj({ minimum: int({ min: 3, max: 120 }), maximum: int({ min: 3, max: 120 }) }),
	default: DEFAULT_SETTINGS,
});
export const PromptHistoryPreference = conversationNavPlugin.preference<boolean>("prompt-history", {
	version: 1,
	schema: bool(),
	default: true,
});
export const RailOnRightPreference = conversationNavPlugin.preference<boolean>("rail-on-right", {
	version: 1,
	schema: bool(),
	default: false,
});
