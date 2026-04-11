import { useRouterState } from "@tanstack/react-router";
import { useEffect, useRef } from "react";
import LoadingBar, { type LoadingBarRef } from "react-top-loading-bar";

export function NavigationProgress() {
	const ref = useRef<LoadingBarRef>(null);
	const isPending = useRouterState({ select: (s) => s.status === "pending" });
	const location = useRouterState({ select: (s) => s.location });
	const isDisclosureSlugRoute = /^\/disclosure\/[^/]+$/.test(location.pathname);
	const hasHeadingHash = Boolean(location.hash && location.hash !== "#");
	const isLandingSectionRoute = location.pathname === "/" && hasHeadingHash;

	useEffect(() => {
		if (isPending) {
			ref.current?.continuousStart();
		} else {
			ref.current?.complete();
		}
	}, [isPending]);

	if ((isDisclosureSlugRoute && hasHeadingHash) || isLandingSectionRoute) {
		return null;
	}

	return (
		<LoadingBar color="var(--primary)" ref={ref} shadow={false} height={2} />
	);
}
