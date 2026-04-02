import { useEffect, useState } from "react";
import { extractTime, getTimeOffset } from "../../lib/time-utils";

interface CurrentTimeMarkerProps {
	shiftStart: string;
	displayEnd: string;
	slotWidth: number;
	timezone: string;
}

export function CurrentTimeMarker({
	shiftStart,
	displayEnd,
	slotWidth,
	timezone,
}: CurrentTimeMarkerProps) {
	const [now, setNow] = useState(() => extractTime(new Date(), timezone));

	useEffect(() => {
		const interval = setInterval(
			() => setNow(extractTime(new Date(), timezone)),
			60000,
		);
		return () => clearInterval(interval);
	}, [timezone]);

	const offset = getTimeOffset(now, shiftStart, slotWidth, timezone);
	const maxOffset = getTimeOffset(displayEnd, shiftStart, slotWidth, timezone);

	// Hide marker if it's outside the current visible timeline range
	if (offset < 0 || offset > maxOffset) {
		return null;
	}

	return (
		<div
			className="absolute top-0 bottom-0 pointer-events-none"
			style={{ left: `${offset}px`, zIndex: 60 }}
		>
			{/* The Line */}
			<div className="absolute inset-y-0 w-px bg-indigo-500 shadow-[0_0_8px_rgba(99,102,241,0.5)]" />

			{/* The Label */}
			<div
				className="absolute -translate-x-1/2 px-1 py-0.5 bg-indigo-500 text-white text-[7px] font-black rounded uppercase tracking-tighter shadow-md flex items-center gap-1"
				style={{ top: "8px" }}
			>
				<div className="size-1 bg-white rounded-full animate-pulse" />
				NOW ({now})
			</div>
		</div>
	);
}
