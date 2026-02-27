import { useRouterState } from "@tanstack/react-router";
import { useEffect, useRef } from "react";
import LoadingBar, { type LoadingBarRef } from "react-top-loading-bar";

export function NavigationProgress() {
	const ref = useRef<LoadingBarRef>(null);
	const isPending = useRouterState({ select: (s) => s.status === "pending" });

	useEffect(() => {
		if (isPending) {
			ref.current?.continuousStart();
		} else {
			ref.current?.complete();
		}
	}, [isPending]);

	return (
		<LoadingBar color="var(--primary)" ref={ref} shadow={false} height={2} />
	);
}
