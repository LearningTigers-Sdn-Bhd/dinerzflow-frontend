// Settings that belong to this device, such as its till and printer.
const PREFIX = "dinerzflow-pos:";
const CHANGED = "dinerzflow-pos-settings";

export function readSetting(key: string): string | null {
	return localStorage.getItem(PREFIX + key);
}

export function writeSetting(key: string, value: string) {
	localStorage.setItem(PREFIX + key, value);
	window.dispatchEvent(new Event(CHANGED));
}

export function removeSetting(key: string) {
	localStorage.removeItem(PREFIX + key);
	window.dispatchEvent(new Event(CHANGED));
}

export function settingKeys(prefix: string): string[] {
	return Object.keys(localStorage)
		.filter((key) => key.startsWith(PREFIX + prefix))
		.map((key) => key.slice(PREFIX.length))
		.sort();
}

export function subscribeToSettings(onChange: () => void) {
	window.addEventListener(CHANGED, onChange);
	// Another tab changed it.
	window.addEventListener("storage", onChange);
	return () => {
		window.removeEventListener(CHANGED, onChange);
		window.removeEventListener("storage", onChange);
	};
}

/** The restaurant this device sold for last. */
export const LAST_RESTAURANT = "restaurant";
