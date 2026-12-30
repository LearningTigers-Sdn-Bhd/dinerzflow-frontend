import { useQuery } from "@tanstack/react-query";
import { Link, useRouterState } from "@tanstack/react-router";
import { MoreHorizontal } from "lucide-react";
import { useMemo } from "react";
import { useAuth } from "@/components/provider/auth-provider";
import { useSidebar } from "@/components/ui/sidebar";
import { useMediaQuery } from "@/hooks/use-media-query";
import { usePermissions, useSystemPermissions } from "@/hooks/use-permissions";
import { posRestaurantIds } from "@/server/api/permissions";
import { restaurantsQueryOptions } from "@/server/api/restaurants";
import { restaurantSearchDefaults } from "@/server/api/restaurants/schema";
import {
	filterNavItemsByAccess,
	mobilePrimaryItems,
} from "../sidebar/sidebar-data";

export function MobileBottomNav() {
	const { session } = useAuth();
	const pathname = useRouterState({
		select: (state) => state.location.pathname,
	});
	const { isBelowTablet } = useMediaQuery();
	const { setOpenMobile } = useSidebar();
	const { has: hasPermission } = useSystemPermissions();
	const hasPos = posRestaurantIds(usePermissions().permissions).length > 0;

	const { data: restaurantsResponse } = useQuery({
		...restaurantsQueryOptions({
			...restaurantSearchDefaults,
			lifecycle_state: "all",
			per_page: 1,
		}),
		enabled: Boolean(session),
	});

	const hasEligibleRestaurant = (restaurantsResponse?.data?.length ?? 0) > 0;
	const mainItems = useMemo(
		() =>
			filterNavItemsByAccess(
				mobilePrimaryItems,
				hasPermission,
				hasEligibleRestaurant,
				hasPos,
			),
		[hasPermission, hasEligibleRestaurant, hasPos],
	);

	if (!session || !isBelowTablet) {
		return null;
	}

	const isPrimaryActive = mainItems.some((item) =>
		pathname.startsWith(item.url),
	);

	return (
		<nav className="fixed inset-x-0 bottom-0 z-40 border-border border-t bg-background/95 px-2 pt-3 pb-[calc(1rem+env(safe-area-inset-bottom))] backdrop-blur supports-[backdrop-filter]:bg-background/85 lg:hidden">
			<ul className="grid auto-cols-fr grid-flow-col gap-1">
				{mainItems.map((item) => (
					<li key={item.title}>
						<Link to={item.url} activeOptions={{ exact: false }}>
							{({ isActive }) => (
								<span
									className={`flex min-h-14 w-full flex-col items-center justify-center rounded-lg px-2 py-2.5 font-medium text-[11px] transition-colors ${
										isActive
											? "bg-sidebar-accent text-sidebar-accent-foreground"
											: "text-muted-foreground"
									}`}
								>
									{item.icon ? <item.icon className="mb-0.5 size-5" /> : null}
									{item.title}
								</span>
							)}
						</Link>
					</li>
				))}
				<li>
					<button
						type="button"
						onClick={() => setOpenMobile(true)}
						className={`flex min-h-14 w-full flex-col items-center justify-center rounded-lg px-2 py-2.5 font-medium text-[11px] transition-colors ${
							!isPrimaryActive
								? "bg-sidebar-accent text-sidebar-accent-foreground"
								: "text-muted-foreground"
						}`}
					>
						<MoreHorizontal className="mb-0.5 size-5" />
						More
					</button>
				</li>
			</ul>
		</nav>
	);
}
