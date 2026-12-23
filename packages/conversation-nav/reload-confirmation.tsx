import { createPortal, useMessages } from "@earendil-works/pi-roam/v1/web";
import { useEffect, useId, useRef, useState } from "react";
import { messages } from "./messages.ts";
import scope from "./navigator.module.css";
import styles from "./reload-confirmation.module.css";
import { RELOAD_CONFIRM_EVENT } from "./reload-page.ts";

export function ReloadConfirmation() {
	const { t } = useMessages(messages);
	const [request, setRequest] = useState<{ message: string }>();
	const [busy, setBusy] = useState(false);
	const dialog = useRef<HTMLDialogElement>(null);
	const cancel = useRef<HTMLButtonElement>(null);
	const reloading = useRef(false);
	const id = useId();
	useEffect(() => {
		const receive = (event: Event) => {
			if (!(event instanceof CustomEvent) || typeof event.detail?.message !== "string" || reloading.current) return;
			setRequest({ message: event.detail.message });
		};
		document.addEventListener(RELOAD_CONFIRM_EVENT, receive);
		return () => document.removeEventListener(RELOAD_CONFIRM_EVENT, receive);
	}, []);
	useEffect(() => {
		const element = dialog.current;
		if (!element) return;
		if (request && !element.open) {
			element.showModal();
			cancel.current?.focus();
		} else if (!request && element.open) element.close();
	}, [request]);
	return createPortal(
		<dialog
			ref={dialog}
			className={`${scope.scope} ${styles.popup}`}
			aria-labelledby={`${id}-title`}
			aria-describedby={`${id}-body`}
			onCancel={(event) => {
				event.preventDefault();
				if (!busy) setRequest(undefined);
			}}
			onClose={() => {
				if (!busy) setRequest(undefined);
			}}
		>
			<h2 id={`${id}-title`}>{t("backgroundReloadPage")}</h2>
			<p id={`${id}-body`}>{request?.message}</p>
			<div className={styles.actions}>
				<button ref={cancel} type="button" disabled={busy} onClick={() => setRequest(undefined)}>
					{t("cancel")}
				</button>
				<button
					type="button"
					className={styles.confirm}
					disabled={busy}
					onClick={() => {
						if (reloading.current) return;
						reloading.current = true;
						setBusy(true);
						window.location.reload();
					}}
				>
					{busy ? t("backgroundReloadInProgress") : t("backgroundReloadConfirmAction")}
				</button>
			</div>
		</dialog>,
		document.body,
	);
}
