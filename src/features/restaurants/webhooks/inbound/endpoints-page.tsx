import { useSuspenseQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import { EndpointCard } from "@/components/endpoints/core/endpoint-card";
import { inboundEndpointListOptions } from "@/server/api/inbound-endpoints";
import type { InboundEndpoint } from "@/server/api/inbound-endpoints/schema";
import { useInboundEndpointsActions } from "./endpoints-context";

interface InboundEndpointsPageProps {
	publicId: string;
}

export function InboundEndpointsPage({ publicId }: InboundEndpointsPageProps) {
	const { data: endpoints } = useSuspenseQuery(
		inboundEndpointListOptions(publicId),
	);
	const { isTableReservationEnabled } = useInboundEndpointsActions();

	const allowedCategories = useMemo(
		() => [
			"onboarding",
			"recommendations",
			"vouchers",
			...(isTableReservationEnabled ? ["reservations"] : []),
		],
		[isTableReservationEnabled],
	);

	const groupedEndpoints = useMemo(() => {
		const groups: Record<string, InboundEndpoint[]> = Object.fromEntries(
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
			{Object.entries(groupedEndpoints).map(([category, items]) => (
				<section key={category} className="space-y-6">
					<div className="flex items-center gap-4">
						<h3 className="font-semibold text-lg capitalize tracking-tight">
							{category}
						</h3>
						<div className="h-px flex-1 bg-border" />
					</div>

					<div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
						{items.map((endpoint) => (
							<EndpointCard key={endpoint.slug} endpoint={endpoint} />
						))}
					</div>

					{items.length === 0 && (
						<p className="py-4 text-muted-foreground text-sm italic">
							No endpoints available for this category.
						</p>
					)}
				</section>
			))}
		</div>
	);
}
