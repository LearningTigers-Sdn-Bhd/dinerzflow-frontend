import { useId, useLayoutEffect } from "react";
import type { BreadcrumbListItem } from "@/store/breadcrumbs-store";
import { useBreadcrumbStore } from "@/store/breadcrumbs-store";

export function useBreadcrumbs(items: BreadcrumbListItem[]) {
	const id = useId();
	const registerBreadcrumbs = useBreadcrumbStore((s) => s.registerBreadcrumbs);
	const unregisterBreadcrumbs = useBreadcrumbStore(
		(s) => s.unregisterBreadcrumbs,
	);

	useLayoutEffect(() => {
		registerBreadcrumbs(id, items);

		return () => {
			unregisterBreadcrumbs(id);
		};
	}, [id, items, registerBreadcrumbs, unregisterBreadcrumbs]);
}
