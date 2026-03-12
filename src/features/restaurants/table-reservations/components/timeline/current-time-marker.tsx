import { useEffect, useState } from "react";
import { getTimeOffset } from "../../lib/time-utils";

interface CurrentTimeMarkerProps {
	shiftStart: string;
	slotWidth: number;
}

export function CurrentTimeMarker({
	shiftStart,
	slotWidth,
}: CurrentTimeMarkerProps) {
	const [now, setNow] = useState(() => new Date());

	useEffect(() => {
		const interval = setInterval(() => setNow(new Date()), 60000);
		return () => clearInterval(interval);
	}, []);

	const offset = getTimeOffset(now, shiftStart, slotWidth);

	return (
		<div
			className="absolute top-0 bottom-0 z-10 w-px bg-primary shadow-[0_0_8px_rgba(var(--primary),0.5)] pointer-events-none transition-all duration-1000 ease-linear"
			style={{ left: `${offset}px` }}
		/>
	);
}
