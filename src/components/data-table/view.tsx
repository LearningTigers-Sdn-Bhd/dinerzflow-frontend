import { Activity, type ReactNode } from "react";
import { useResponsiveBranch } from "@/hooks/use-responsive-branch";

interface DataTableViewProps {
	mode: "desktop" | "mobile";
	children: ReactNode;
	renderMode?: "mount" | "activity" | "css";
}

/**
 * Responsive wrapper for desktop/mobile branches.
 */
export function DataTableView({
	mode,
	children,
	renderMode = "mount",
}: DataTableViewProps) {
	const responsive = useResponsiveBranch({
		keepMountedOnceVisited: renderMode === "activity",
	});

	const isActive =
		mode === "desktop" ? responsive.isDesktop : responsive.isMobile;
	const shouldRender =
		mode === "desktop"
			? responsive.shouldRenderDesktop
			: responsive.shouldRenderMobile;

	if (renderMode === "css") {
		return (
			<div className={mode === "desktop" ? "hidden md:block" : "md:hidden"}>
				{children}
			</div>
		);
	}

	if (!shouldRender) {
		return null;
	}

	if (renderMode === "activity") {
		return (
			<Activity mode={isActive ? "visible" : "hidden"}>{children}</Activity>
		);
	}

	return children;
}
