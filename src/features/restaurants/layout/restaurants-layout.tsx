import { useSuspenseQuery } from "@tanstack/react-query";
import { Link, useMatchRoute } from "@tanstack/react-router";
import {
	BarChart2,
	CalendarDays,
	ChevronDown,
	ContactRound,
	LayoutDashboard,
	LayoutPanelTop,
	PlugZap,
	Send,
	Sparkles,
	Star,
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
import { useWebhookPermissions } from "@/features/restaurants/webhook-integrations/hooks/use-webhook-permissions";
import { useRestaurantPermissionContext } from "@/hooks/use-permissions";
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
	const { has } = useRestaurantPermissionContext(publicId);

	const { data: restaurantData } = useSuspenseQuery(
		restaurantQueryOptions(publicId),
	);
	const { canViewWebhookIntegrations } = useWebhookPermissions(
		restaurantData.data.id,
	);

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
			{
				title: "Recommendations",
				href: `/restaurants/${publicId}/recommendations`,
				icon: Star,
			},
			{
				title: "Vouchers",
				href: `/restaurants/${publicId}/vouchers`,
				icon: Ticket,
			},
			{
				title: "Vouchers Sent",
				href: `/restaurants/${publicId}/vouchers-sent`,
				icon: Send,
			},
		];

		if (has("feature:surprise_mechanics")) {
			items.push({
				title: "Surprise Mechanics",
				href: `/restaurants/${publicId}/surprise-mechanics`,
				icon: Sparkles,
			});
		}

		if (has("feature:table_reservation")) {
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

		if (canViewWebhookIntegrations) {
			items.push({
				title: "Webhook Integrations",
				href: `/restaurants/${publicId}/webhook-integrations`,
				icon: Webhook,
			});
		}

		if (has("feature:pos_system_integration") && has("pos_integration:view")) {
			items.push({
				title: "POS Integrations",
				href: `/restaurants/${publicId}/pos-integrations`,
				icon: PlugZap,
			});
		}

		return items;
	}, [publicId, has, canViewWebhookIntegrations]);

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
					<DropdownMenuTrigger className="inline-flex h-9 w-full items-center justify-between rounded-md border border-border bg-background px-2.5 font-medium text-sm shadow-xs hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground dark:border-input dark:bg-input/30 dark:hover:bg-input/50">
						<span className="flex items-center gap-2">
							<activeItem.icon className="size-4" />
							{activeItem.title}
						</span>
						<ChevronDown className="size-4 opacity-50" />
					</DropdownMenuTrigger>
					<DropdownMenuContent
						className="flex w-(--anchor-width) flex-col gap-1 p-1"
						sideOffset={8}
					>
						{navItems.map((item) => (
							<DropdownMenuItem key={item.href} className="p-0">
								<Link
									to={item.href}
									className={cn(
										"flex w-full cursor-pointer items-center rounded-md px-3 py-2 transition-colors",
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
				<aside className="sticky top-[calc(3.5rem+1.5rem)] hidden self-start md:block">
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
													"group flex items-center rounded-lg py-1.5 font-medium text-sm transition-all duration-200",
													"xl:gap-3 xl:px-3",
													"justify-center px-2 xl:justify-start",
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
