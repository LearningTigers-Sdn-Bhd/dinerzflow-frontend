"use client";

import { type HTMLMotionProps, motion } from "motion/react";

interface FadeInProps extends HTMLMotionProps<"div"> {
	direction?: "up" | "down" | "left" | "right" | "none";
	delay?: number;
	duration?: number;
	distance?: number;
	viewportOnce?: boolean;
	viewportAmount?: number | "some" | "all";
}

export function FadeIn({
	children,
	direction = "up",
	delay = 0,
	duration = 0.5,
	distance = 20,
	viewportOnce = false,
	viewportAmount = 0.2,
	className,
	...props
}: FadeInProps) {
	const directions = {
		up: { y: distance },
		down: { y: -distance },
		left: { x: distance },
		right: { x: -distance },
		none: { x: 0, y: 0 },
	};

	return (
		<motion.div
			initial={{
				opacity: 0,
				...directions[direction],
			}}
			whileInView={{
				opacity: 1,
				x: 0,
				y: 0,
			}}
			viewport={{
				once: viewportOnce,
				amount: viewportAmount,
			}}
			transition={{
				duration,
				delay,
				ease: [0.21, 0.47, 0.32, 0.98], // Custom "smooth" ease
			}}
			className={className}
			{...props}
		>
			{children}
		</motion.div>
	);
}
