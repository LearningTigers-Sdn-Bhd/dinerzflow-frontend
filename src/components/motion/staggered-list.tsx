"use client";

import { type HTMLMotionProps, motion, type Variants } from "motion/react";
import { createContext, useContext } from "react";

interface StaggerContextValue {
	itemVariants: Variants;
}

const StaggerContext = createContext<StaggerContextValue | null>(null);

interface StaggeredListProps extends HTMLMotionProps<"div"> {
	stagger?: number;
	delay?: number;
	viewportOnce?: boolean;
	viewportAmount?: number | "some" | "all";
}

export function StaggeredList({
	children,
	stagger = 0.1,
	delay = 0,
	viewportOnce = false,
	viewportAmount = 0.2,
	className,
	...props
}: StaggeredListProps) {
	const container = {
		hidden: { opacity: 0 },
		show: {
			opacity: 1,
			transition: {
				staggerChildren: stagger,
				delayChildren: delay,
			},
		},
	};

	// Default item variants - can be overridden by individual StaggeredItem if we wanted
	const itemVariants: Variants = {
		hidden: { opacity: 0, y: 20 },
		show: {
			opacity: 1,
			y: 0,
			transition: {
				duration: 0.5,
				ease: [0.21, 0.47, 0.32, 0.98],
			},
		},
	};

	return (
		<StaggerContext.Provider value={{ itemVariants }}>
			<motion.div
				variants={container}
				initial="hidden"
				whileInView="show"
				viewport={{ once: viewportOnce, amount: viewportAmount }}
				className={className}
				{...props}
			>
				{children}
			</motion.div>
		</StaggerContext.Provider>
	);
}

interface StaggeredItemProps extends HTMLMotionProps<"div"> {
	direction?: "up" | "down" | "left" | "right" | "none";
	distance?: number;
}

export function StaggeredItem({
	children,
	direction = "up",
	distance = 20,
	className,
	...props
}: StaggeredItemProps) {
	const context = useContext(StaggerContext);

	const directions = {
		up: { y: distance },
		down: { y: -distance },
		left: { x: distance },
		right: { x: -distance },
		none: { x: 0, y: 0 },
	};

	const customVariants: Variants = context
		? {
				...context.itemVariants,
				hidden: { opacity: 0, ...directions[direction] },
			}
		: {
				hidden: { opacity: 0, ...directions[direction] },
				show: {
					opacity: 1,
					x: 0,
					y: 0,
					transition: {
						duration: 0.5,
						ease: [0.21, 0.47, 0.32, 0.98],
					},
				},
			};

	return (
		<motion.div variants={customVariants} className={className} {...props}>
			{children}
		</motion.div>
	);
}
