import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import { useAuth } from "@/components/provider/auth-provider";
import {
	Sidebar,
	SidebarContent,
	SidebarFooter,
	SidebarHeader,
	SidebarRail,
} from "@/components/ui/sidebar";
import { useMediaQuery } from "@/hooks/use-media-query";
import { usePermissions, useSystemPermissions } from "@/hooks/use-permissions";
import { posRestaurantIds } from "@/server/api/permissions";
import { restaurantsQueryOptions } from "@/server/api/restaurants";
import { restaurantSearchDefaults } from "@/server/api/restaurants/schema";
import { Header } from "./header";
import { NavMain } from "./nav-main";
import { NavUser, UserInfo } from "./nav-user";
import { filterNavItemsByAccess, navMainItems } from "./sidebar-data";

export function AppSidebar(props: React.ComponentProps<typeof Sidebar>) {
	const { session } = useAuth();
	const { isBelowTablet } = useMediaQuery();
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

	const filteredNavMainItems = useMemo(
		() =>
			filterNavItemsByAccess(
				navMainItems,
				hasPermission,
				hasEligibleRestaurant,
				hasPos,
			),
		[hasPermission, hasEligibleRestaurant, hasPos],
	);
	// const filteredToolsItems = useMemo(
	// 	() =>
	// 		filterNavItemsByAccess(toolsNavItems, userRole, hasEligibleRestaurant),
	// 	[userRole, hasEligibleRestaurant],
	// );

	if (!session) {
		return null;
	}

	const displayName = session.name || session.email;

	return (
		<Sidebar {...props}>
			<SidebarHeader>
				<Header compact={isBelowTablet} />
			</SidebarHeader>
			<SidebarContent>
				{isBelowTablet ? (
					<>
						{/* <NavMain items={filteredToolsItems} label="Tools" /> */}
						<NavUser
							mode="inline"
							user={{
								id: session.id,
								name: displayName,
								email: session.email,
								image_url: session.image_url,
							}}
						/>
					</>
				) : (
					<>
						<NavMain items={filteredNavMainItems} />
						{/* <NavMain items={filteredToolsItems} label="Tools" /> */}
					</>
				)}
			</SidebarContent>
			<SidebarFooter
				className={
					isBelowTablet
						? "shrink-0 border-t bg-sidebar pt-3 pb-[calc(1rem+env(safe-area-inset-bottom))]"
						: undefined
				}
			>
				{!isBelowTablet ? (
					<NavUser
						user={{
							id: session.id,
							name: displayName,
							email: session.email,
							image_url: session.image_url,
						}}
					/>
				) : (
					<UserInfo
						className="flex items-center gap-2 rounded-lg px-2 py-2.5"
						user={{
							id: session.id,
							name: displayName,
							email: session.email,
							image_url: session.image_url,
						}}
					/>
				)}
			</SidebarFooter>
			<SidebarRail />
		</Sidebar>
	);
}
