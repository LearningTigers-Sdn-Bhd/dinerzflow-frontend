import { useEffect, useState } from "react";

/** The current time, refreshed twice a minute for waiting times on screen. */
export function useNow() {
	const [now, setNow] = useState(() => Date.now());
	useEffect(() => {
		const timer = setInterval(() => setNow(Date.now()), 30_000);
		return () => clearInterval(timer);
	}, []);
	return now;
}

export function minutesSince(time: string, now: number) {
	return Math.max(0, Math.floor((now - Date.parse(time)) / 60_000));
}
