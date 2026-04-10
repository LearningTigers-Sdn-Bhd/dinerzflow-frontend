import { useSuspenseQuery } from "@tanstack/react-query";
import { Link, Outlet, useMatchRoute } from "@tanstack/react-router";
import { useMemo } from "react";
import { useBreadcrumbs } from "@/hooks/use-breadcrumbs";
import { cn } from "@/lib/utils";
import { restaurantQueryOptions } from "@/server/api/restaurants";
import { WebhookHeading } from "./webhook-heading";

interface WebhookLayoutProps {
	publicId: string;
}

export function WebhookLayout({ publicId }: WebhookLayoutProps) {
	const matchRoute = useMatchRoute();
	const { data: restaurantData } = useSuspenseQuery(
		restaurantQueryOptions(publicId),
	);
	const restaurant = restaurantData.data;

	const isInbound = matchRoute({
		to: "/restaurants/$publicId/webhooks/inbounds",
		fuzzy: true,
	});

	const currentType = isInbound ? "inbound" : "outbound";

	const breadcrumbs = useMemo(
		() => [
			{ label: "Dashboard", link: "/dashboard" },
			{ label: "Restaurants", link: "/restaurants" },
			{ label: restaurant.name, link: `/restaurants/${publicId}` },
			{ label: "Webhooks", link: `/restaurants/${publicId}/webhooks/inbounds` },
			{
				label: isInbound ? "Inbound Endpoints" : "Outbound Webhooks",
				link: null,
			},
		],
		[restaurant.name, publicId, isInbound],
	);
	useBreadcrumbs(breadcrumbs);

	const tabs = [
		{
			name: "Inbound Endpoints",
			to: "/restaurants/$publicId/webhooks/inbounds",
			isActive: isInbound,
		},
		{
			name: "Outbound Webhooks",
			to: "/restaurants/$publicId/webhooks/outbounds",
			isActive: !isInbound,
		},
	];

	return (
		<div className="flex w-full max-w-7xl flex-col gap-8">
			<WebhookHeading type={currentType} />

			<div className="border-border/60 border-b">
				<nav className="-mb-px flex space-x-8" aria-label="Tabs">
					{tabs.map((tab) => (
						<Link
							key={tab.name}
							to={tab.to}
							params={{ publicId }}
							className={cn(
								"whitespace-nowrap border-b-2 px-1 py-4 font-medium text-sm transition-all duration-200",
								tab.isActive
									? "border-primary text-primary shadow-[0_1px_0_0_currentColor]"
									: "border-transparent text-muted-foreground hover:border-border hover:text-foreground",
							)}
						>
							{tab.name}
						</Link>
					))}
				</nav>
			</div>

			<div className="flex-1">
				<Outlet />
			</div>
		</div>
	);
}
