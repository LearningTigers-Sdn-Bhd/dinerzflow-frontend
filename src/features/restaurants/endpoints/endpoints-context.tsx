import { createFeatureContext } from "@/lib/create-feature-context";

export type EndpointsActionsContextValue = {
	openDetails: (slug: string) => void;
	isTableReservationEnabled: boolean;
};

export const [useEndpointsActions, EndpointsActionsProvider] =
	createFeatureContext<EndpointsActionsContextValue>("EndpointsActions");
