import { useSyncExternalStore } from "react";

// Browsers only allow full screen from a tap or click, so call this in an event handler.
export function enterFullscreen() {
	// Refused by some browsers and embedded pages. The till works without it.
	document.documentElement.requestFullscreen?.().catch(() => {});
}

export function exitFullscreen() {
	if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
}

function subscribe(onChange: () => void) {
	document.addEventListener("fullscreenchange", onChange);
	return () => document.removeEventListener("fullscreenchange", onChange);
}

export function useFullscreen() {
	const isOn = useSyncExternalStore(
		subscribe,
		() => Boolean(document.fullscreenElement),
		() => false,
	);
	// iPhones have no full screen for web pages.
	const isSupported = useSyncExternalStore(
		subscribe,
		() => document.fullscreenEnabled ?? false,
		() => false,
	);
	return { isOn, isSupported };
}
