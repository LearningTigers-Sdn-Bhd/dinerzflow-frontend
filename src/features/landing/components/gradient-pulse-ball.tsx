import type { CSSProperties } from "react";

interface GradientPulseBallProps {
	className?: string;
	colorClassName?: string;
	delayMs?: number;
	durationMs?: number;
}

export function GradientPulseBall({
	className = "",
	colorClassName = "bg-rose-500/10",
	delayMs,
	durationMs,
}: GradientPulseBallProps) {
	const style: CSSProperties = {
		...(typeof delayMs === "number" ? { animationDelay: `${delayMs}ms` } : {}),
		...(typeof durationMs === "number"
			? { animationDuration: `${durationMs}ms` }
			: {}),
	};

	return (
		<div
			className={`pointer-events-none absolute animate-pulse rounded-full ${colorClassName} ${className}`}
			style={style}
		/>
	);
}
