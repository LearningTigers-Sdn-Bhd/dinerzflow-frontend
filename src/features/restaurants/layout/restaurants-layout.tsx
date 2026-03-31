import { useSuspenseQuery } from "@tanstack/react-query";
import { Link, useMatchRoute } from "@tanstack/react-router";
import {
	BarChart2,
	CalendarDays,
	ChevronDown,
	ContactRound,
	LayoutDashboard,
	LayoutPanelTop,
	Sparkles,
	Ticket,
	Users,
	Webhook,
} from "lucide-react";
import { useMemo } from "react";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
	Tooltip,
	TooltipContent,
	TooltipProvider,
	TooltipTrigger,
} from "@/components/ui/tooltip";
import { useRestaurantFeatures } from "@/features/restaurants/hooks/use-restaurant-features";
import { useRestaurantPermissions } from "@/features/restaurants/hooks/use-restaurant-permissions";
import { cn } from "@/lib/utils";
import { restaurantQueryOptions } from "@/server/api/restaurants";

export function RestaurantsLayout({
	publicId,
	children,
}: {
	publicId: string;
	children: React.ReactNode;
}) {
	const matchRoute = useMatchRoute();
	const { isTableReservationEnabled, isSurpriseMechanicsEnabled } =
		useRestaurantFeatures(publicId);

	const { data: restaurantData } = useSuspenseQuery(
		restaurantQueryOptions(publicId),
	);
	const permissions = useRestaurantPermissions(restaurantData.data);

	const navItems = useMemo(() => {
		const items = [
			{
				title: "Overview",
				href: `/restaurants/${publicId}`,
				icon: LayoutDashboard,
			},
			{
				title: "Analytics",
				href: `/restaurants/${publicId}/analytics`,
				icon: BarChart2,
			},
			{
				title: "Team",
				href: `/restaurants/${publicId}/team`,
				icon: Users,
			},
			{
				title: "Customers",
				href: `/restaurants/${publicId}/customers`,
				icon: ContactRound,
			},
		];

		if (isTableReservationEnabled) {
			items.push({
				title: "Reservations",
				href: `/restaurants/${publicId}/reservations`,
				icon: CalendarDays,
			});
			items.push({
				title: "Table Planning",
				href: `/restaurants/${publicId}/table-planning`,
				icon: LayoutPanelTop,
			});
		}

		if (isSurpriseMechanicsEnabled) {
			items.push({
				title: "Surprise Mechanics",
				href: `/restaurants/${publicId}/surprise-mechanics`,
				icon: Sparkles,
			});
		}

		items.push({
			title: "Vouchers",
			href: `/restaurants/${publicId}/vouchers`,
			icon: Ticket,
		});

		if (permissions.canViewWebhooks) {
			items.push({
				title: "Inbound",
				href: `/restaurants/${publicId}/endpoints`,
				icon: Webhook,
			});
			items.push({
				title: "Outbound",
				href: `/restaurants/${publicId}/webhooks/outbounds`,
				icon: Webhook,
			});
		}

		return items;
	}, [
		publicId,
		isTableReservationEnabled,
		isSurpriseMechanicsEnabled,
		permissions.canViewWebhooks,
	]);

	const activeItem =
		navItems.find((item) =>
			matchRoute({
				to: item.href,
				fuzzy: true,
			}),
		) || navItems[0];

	return (
		<div className="flex flex-col gap-8 py-6">
			{/* Mobile Nav */}
			<div className="md:hidden">
				<DropdownMenu>
					<DropdownMenuTrigger className="border-border bg-background hover:bg-muted hover:text-foreground dark:bg-input/30 dark:border-input dark:hover:bg-input/50 aria-expanded:bg-muted aria-expanded:text-foreground shadow-xs inline-flex h-9 w-full items-center justify-between rounded-md border px-2.5 text-sm font-medium">
						<span className="flex items-center gap-2">
							<activeItem.icon className="size-4" />
							{activeItem.title}
						</span>
						<ChevronDown className="size-4 opacity-50" />
					</DropdownMenuTrigger>
					<DropdownMenuContent
						className="w-(--anchor-width) p-1 flex flex-col gap-1"
						sideOffset={8}
					>
						{navItems.map((item) => (
							<DropdownMenuItem key={item.href} className="p-0">
								<Link
									to={item.href}
									className={cn(
										"flex w-full items-center px-3 py-2 cursor-pointer rounded-md transition-colors",
										matchRoute({ to: item.href, fuzzy: true })
											? "bg-primary text-primary-foreground"
											: "hover:bg-accent",
									)}
								>
									<item.icon className="mr-2 size-4" />
									{item.title}
								</Link>
							</DropdownMenuItem>
						))}
					</DropdownMenuContent>
				</DropdownMenu>
			</div>

			{/* md+ layout */}
			<div className="grid grid-cols-1 gap-10 md:grid-cols-[auto_1fr]">
				{/* Sidebar Nav */}
				<aside className="hidden md:block sticky top-[calc(3.5rem+1.5rem)] self-start">
					<TooltipProvider delay={300}>
						<nav className="flex flex-col gap-1">
							{navItems.map((item) => (
								<Tooltip key={item.href}>
									<TooltipTrigger
										render={(props) => (
											<Link
												to={item.href}
												activeOptions={{
													exact: item.href === `/restaurants/${publicId}`,
												}}
												className={cn(
													"group flex items-center rounded-lg py-1.5 text-sm font-medium transition-all duration-200",
													"xl:gap-3 xl:px-3",
													"px-2 justify-center xl:justify-start",
												)}
												activeProps={{
													className:
														"bg-primary text-primary-foreground shadow-md shadow-primary/20",
												}}
												inactiveProps={{
													className:
														"text-muted-foreground hover:bg-primary/10 hover:text-primary",
												}}
												{...props}
											>
												{({ isActive }) => (
													<>
														<item.icon
															className={cn(
																"size-4 shrink-0 transition-colors",
																isActive
																	? "text-primary-foreground"
																	: "text-muted-foreground group-hover:text-primary",
															)}
														/>
														<span className="hidden xl:block">
															{item.title}
														</span>
													</>
												)}
											</Link>
										)}
									/>
									{/* Only show tooltip when text is hidden (< xl) */}
									<TooltipContent side="right" className="xl:hidden">
										{item.title}
									</TooltipContent>
								</Tooltip>
							))}
						</nav>
					</TooltipProvider>
				</aside>

				{/* Main Content */}
				<main className="min-w-0">{children}</main>
			</div>
		</div>
	);
}
