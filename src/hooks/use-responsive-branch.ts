import * as React from "react";

const MOBILE_BREAKPOINT = 768;

export type ResponsiveMode = "desktop" | "mobile";

interface UseResponsiveBranchOptions {
	breakpoint?: number;
	initialMode?: ResponsiveMode;
	keepMountedOnceVisited?: boolean;
}

export function useResponsiveBranch({
	breakpoint = MOBILE_BREAKPOINT,
	initialMode = "desktop",
	keepMountedOnceVisited = false,
}: UseResponsiveBranchOptions = {}) {
	const [mode, setMode] = React.useState<ResponsiveMode>(initialMode);
	const [isResolved, setIsResolved] = React.useState(false);
	const [hasVisitedMobile, setHasVisitedMobile] = React.useState(
		initialMode === "mobile",
	);
	const [hasVisitedDesktop, setHasVisitedDesktop] = React.useState(
		initialMode === "desktop",
	);

	React.useEffect(() => {
		const query = `(max-width: ${breakpoint - 1}px)`;
		const mediaQuery = window.matchMedia(query);

		const updateMode = () => {
			const nextMode: ResponsiveMode = mediaQuery.matches
				? "mobile"
				: "desktop";
			setMode(nextMode);
			setIsResolved(true);
		};

		mediaQuery.addEventListener("change", updateMode);
		updateMode();

		return () => {
			mediaQuery.removeEventListener("change", updateMode);
		};
	}, [breakpoint]);

	React.useEffect(() => {
		if (mode === "mobile") {
			setHasVisitedMobile(true);
			return;
		}

		setHasVisitedDesktop(true);
	}, [mode]);

	const shouldRenderMobile = keepMountedOnceVisited
		? hasVisitedMobile || mode === "mobile"
		: mode === "mobile";
	const shouldRenderDesktop = keepMountedOnceVisited
		? hasVisitedDesktop || mode === "desktop"
		: mode === "desktop";

	return {
		mode,
		isMobile: mode === "mobile",
		isDesktop: mode === "desktop",
		isResolved,
		shouldRenderMobile,
		shouldRenderDesktop,
	};
}
