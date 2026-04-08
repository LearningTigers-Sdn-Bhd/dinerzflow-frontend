"use client";

import { type HTMLMotionProps, motion } from "motion/react";

interface InteractiveProps extends HTMLMotionProps<"div"> {
	hoverScale?: number;
	tapScale?: number;
	hoverOpacity?: number;
	transitionType?: "spring" | "tween";
}

export function Interactive({
	children,
	hoverScale = 1.02,
	tapScale = 0.95,
	hoverOpacity = 1,
	transitionType = "spring",
	className,
	...props
}: InteractiveProps) {
	return (
		<motion.div
			whileHover={{
				scale: hoverScale,
				opacity: hoverOpacity,
			}}
			whileTap={{ scale: tapScale }}
			transition={{
				type: transitionType,
				stiffness: 400,
				damping: 17,
			}}
			className={className}
			{...props}
		>
			{children}
		</motion.div>
	);
}
