import { defineFacet } from "@earendil-works/pi-roam/v1";
import { Http } from "@earendil-works/pi-roam/v1/server";
import { Preferences } from "@earendil-works/pi-roam/v1/server/preferences";
import {
	EditingBindingsPreference,
	NavigationPreference,
	PromptHistoryPreference,
	RailOnRightPreference,
} from "./preferences.ts";

export default defineFacet((_host, self) => {
	// Declarative, resource-only CSP extension: local IndexedDB blobs and user-chosen direct media links.
	// Script, connection, frame, worker and form policies are unchanged. Existing pages need a reload.
	self.contribute(Http, { csp: { "img-src": ["https:", "http:"], "media-src": ["blob:", "https:", "http:"] } });
	self.contribute(Preferences, [
		NavigationPreference,
		RailOnRightPreference,
		PromptHistoryPreference,
		EditingBindingsPreference,
	]);
});
