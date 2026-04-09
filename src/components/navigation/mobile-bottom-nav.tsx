import { useQuery } from "@tanstack/react-query";
import { Link, useRouterState } from "@tanstack/react-router";
import { MoreHorizontal } from "lucide-react";
import { useMemo } from "react";
import { useAuth } from "@/components/provider/auth-provider";
import { useSidebar } from "@/components/ui/sidebar";
import { useMediaQuery } from "@/hooks/use-media-query";
import { restaurantsQueryOptions } from "@/server/api/restaurants";
import { restaurantSearchDefaults } from "@/server/api/restaurants/schema";
import {
	filterNavItemsByAccess,
	mapAppRole,
	mobilePrimaryItems,
} from "../sidebar/sidebar-data";

export function MobileBottomNav() {
	const { session } = useAuth();
	const pathname = useRouterState({
		select: (state) => state.location.pathname,
	});
	const { isBelowTablet } = useMediaQuery();
	const { setOpenMobile } = useSidebar();

	const userRole = useMemo(
		() => mapAppRole(session?.role ?? ""),
		[session?.role],
	);
	const { data: restaurantsResponse } = useQuery({
		...restaurantsQueryOptions({
			...restaurantSearchDefaults,
			status: "all",
			per_page: 1,
		}),
		enabled: Boolean(session),
	});

	const hasEligibleRestaurant = (restaurantsResponse?.data?.length ?? 0) > 0;
	const mainItems = useMemo(
		() =>
			filterNavItemsByAccess(
				mobilePrimaryItems,
				userRole,
				hasEligibleRestaurant,
			),
		[userRole, hasEligibleRestaurant],
	);

	if (!session || !isBelowTablet) {
		return null;
	}

	const isPrimaryActive = mainItems.some((item) =>
		pathname.startsWith(item.url),
	);

	return (
		<nav className="bg-background/95 supports-[backdrop-filter]:bg-background/85 border-border fixed inset-x-0 bottom-0 z-40 border-t px-2 pb-[calc(0.75rem+env(safe-area-inset-bottom))] pt-2.5 backdrop-blur lg:hidden">
			<ul className="grid grid-cols-4 gap-1">
				{mainItems.slice(0, 3).map((item) => (
					<li key={item.title}>
						<Link to={item.url} activeOptions={{ exact: false }}>
							{({ isActive }) => (
								<span
									className={`flex min-h-12 w-full flex-col items-center justify-center rounded-lg px-2 py-1.5 text-[11px] font-medium transition-colors ${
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
						className={`flex min-h-12 w-full flex-col items-center justify-center rounded-lg px-2 py-1.5 text-[11px] font-medium transition-colors ${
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
