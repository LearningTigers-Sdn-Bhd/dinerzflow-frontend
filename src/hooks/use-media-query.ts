import * as React from "react";

export const MOBILE_BREAKPOINT = 768;
export const TABLET_BREAKPOINT = 1024;
export const LAPTOP_BREAKPOINT = 1280;

export function useMediaQuery() {
	const [width, setWidth] = React.useState<number | null>(null);

	React.useEffect(() => {
		const onChange = () => {
			setWidth(window.innerWidth);
		};

		onChange();
		window.addEventListener("resize", onChange);
		return () => window.removeEventListener("resize", onChange);
	}, []);

	const viewportWidth = width ?? Number.POSITIVE_INFINITY;

	const isBelowMobile = viewportWidth < MOBILE_BREAKPOINT;
	const isBelowTablet = viewportWidth < TABLET_BREAKPOINT;
	const isBelowLaptop = viewportWidth < LAPTOP_BREAKPOINT;

	const isInitialized = width !== null;

	// Convenience aliases. Prefer isBelow* flags for responsive behavior logic.
	const isMobile = isBelowMobile;
	const isTablet = !isBelowMobile && isBelowTablet;
	const isLaptop = !isBelowTablet && isBelowLaptop;

	return {
		isBelowMobile,
		isBelowTablet,
		isBelowLaptop,
		isMobile,
		isTablet,
		isLaptop,
		isInitialized,
	};
}
