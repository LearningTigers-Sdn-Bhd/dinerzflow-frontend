import { useSuspenseQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import { EndpointCard } from "@/components/endpoints/core/endpoint-card";
import { webhookEndpointListOptions } from "@/server/api/webhook-endpoints";
import type { WebhookEndpoint } from "@/server/api/webhook-endpoints/schema";
import { useEndpointsActions } from "./endpoints-context";
import { EndpointsHeading } from "./endpoints-heading";

interface EndpointsPageProps {
	publicId: string;
}

export function EndpointsPage({ publicId }: EndpointsPageProps) {
	const { data: endpoints } = useSuspenseQuery(
		webhookEndpointListOptions(publicId),
	);
	const { isTableReservationEnabled } = useEndpointsActions();

	const allowedCategories = useMemo(
		() => [
			"onboarding",
			"vouchers",
			...(isTableReservationEnabled ? ["reservations"] : []),
		],
		[isTableReservationEnabled],
	);

	const groupedEndpoints = useMemo(() => {
		const groups: Record<string, WebhookEndpoint[]> = Object.fromEntries(
			allowedCategories.map((cat) => [cat, []]),
		);

		for (const endpoint of endpoints) {
			if (groups[endpoint.category] !== undefined) {
				groups[endpoint.category].push(endpoint);
			}
		}

		return groups;
	}, [endpoints, allowedCategories]);

	return (
		<div className="space-y-10">
			<EndpointsHeading />

			{Object.entries(groupedEndpoints).map(([category, items]) => (
				<section key={category} className="space-y-6">
					<div className="flex items-center gap-4">
						<h3 className="text-lg font-semibold capitalize tracking-tight">
							{category}
						</h3>
						<div className="h-px flex-1 bg-border" />
					</div>

					<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
						{items.map((endpoint) => (
							<EndpointCard key={endpoint.slug} endpoint={endpoint} />
						))}
					</div>

					{items.length === 0 && (
						<p className="text-sm text-muted-foreground italic py-4">
							No endpoints available for this category.
						</p>
					)}
				</section>
			))}
		</div>
	);
}
