import { Button } from "@earendil-works/elanor-react";
import { useMessages } from "@earendil-works/pi-roam/v1/web";
import { MeModalRoute } from "@earendil-works/pi-roam/v1/web/chrome";
import { useModalRouteHref } from "@earendil-works/pi-roam/v1/web/kit";
import { Icon } from "./icons.tsx";
import { messages } from "./messages.ts";
import styles from "./settings-entry.module.css";

/** Native rail contribution, independent of conversation data or a transcript mount. */
export function SettingsEntry() {
	const { t } = useMessages(messages);
	const href = useModalRouteHref();
	return (
		<Button
			hierarchy="tertiary"
			nativeButton={false}
			// biome-ignore lint/a11y/useAnchorContent: Elanor Button renders its labelled children inside this anchor.
			render={<a href={href(MeModalRoute, ["conversation-nav"])} aria-label={t("sidebarSettings")} />}
			className={styles.entry}
			iconStart={<Icon name="settings" />}
			aria-label={t("sidebarSettings")}
			title={t("sidebarSettings")}
			data-conversation-nav-settings-entry=""
		>
			<span className={styles.label}>{t("sidebarSettings")}</span>
		</Button>
	);
}
