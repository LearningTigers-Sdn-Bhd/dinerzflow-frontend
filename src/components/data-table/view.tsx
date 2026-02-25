import type * as React from "react";

interface DataTableViewProps {
	mode: "desktop" | "mobile";
	children: React.ReactNode;
}

/**
 * Responsive wrapper that toggles desktop/mobile branches with CSS.
 */
export function DataTableView({ mode, children }: DataTableViewProps) {
	return (
		<div className={mode === "desktop" ? "hidden md:block" : "md:hidden"}>
			{children}
		</div>
	);
}
