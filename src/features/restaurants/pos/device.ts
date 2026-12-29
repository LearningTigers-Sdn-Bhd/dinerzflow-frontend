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

export function subscribeToSettings(onChange: () => void) {
	window.addEventListener(CHANGED, onChange);
	return () => window.removeEventListener(CHANGED, onChange);
}
