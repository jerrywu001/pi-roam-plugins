export const RELOAD_CONFIRM_EVENT = "wuchao.conversation-nav.confirm-reload";
/** Requests confirmation only. A document reload is possible exclusively from the confirm button. */
export function requestPageReload(message: string) {
	document.dispatchEvent(new CustomEvent(RELOAD_CONFIRM_EVENT, { detail: { message } }));
}
