import { createFeatureContext } from "@/lib/create-feature-context";

export type InboundEndpointsActionsContextValue = {
	openDetails: (slug: string) => void;
	isTableReservationEnabled: boolean;
};

export const [useInboundEndpointsActions, InboundEndpointsActionsProvider] =
	createFeatureContext<InboundEndpointsActionsContextValue>(
		"InboundEndpointsActions",
	);
