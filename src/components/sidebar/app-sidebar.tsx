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
import { restaurantsQueryOptions } from "@/server/api/restaurants";
import { restaurantSearchDefaults } from "@/server/api/restaurants/schema";
import { Header } from "./header";
import { NavMain } from "./nav-main";
import { NavUser, UserInfo } from "./nav-user";
import {
	filterNavItemsByAccess,
	mapAppRole,
	navMainItems,
} from "./sidebar-data";

export function AppSidebar(props: React.ComponentProps<typeof Sidebar>) {
	const { session } = useAuth();
	const { isBelowTablet } = useMediaQuery();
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

	const filteredNavMainItems = useMemo(
		() => filterNavItemsByAccess(navMainItems, userRole, hasEligibleRestaurant),
		[userRole, hasEligibleRestaurant],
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
								image_token: session.image_token,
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
						? "shrink-0 border-t bg-sidebar pt-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))]"
						: undefined
				}
			>
				{!isBelowTablet ? (
					<NavUser
						user={{
							id: session.id,
							name: displayName,
							email: session.email,
							image_token: session.image_token,
						}}
					/>
				) : (
					<UserInfo
						className="rounded-lg px-2 py-2 flex items-center gap-2"
						user={{
							id: session.id,
							name: displayName,
							email: session.email,
							image_token: session.image_token,
						}}
					/>
				)}
			</SidebarFooter>
			<SidebarRail />
		</Sidebar>
	);
}
