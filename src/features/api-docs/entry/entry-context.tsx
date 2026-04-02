import { Ticket } from "lucide-react";
import { useMemo } from "react";
import { usePublicRestaurantFeatures } from "@/features/restaurants/hooks/use-restaurant-features";

export interface ApiDocsDomain {
	id: string;
	title: string;
	description: string;
	icon: React.ElementType;
	to: string;
	featureFlag?: string;
}

export const API_DOCS_DOMAINS: ApiDocsDomain[] = [
	{
		id: "vouchers",
		title: "Vouchers",
		description:
			"Manage restaurant vouchers, distributions, and redemptions via REST API.",
		icon: Ticket,
		to: "/api-docs/restaurants/$publicId/vouchers",
	},
	/*
	{
		id: "reservations",
		title: "Table Reservations",
		description:
			"Manage restaurant table planning and reservations via REST API.",
		icon: LayoutPanelTop,
		to: "/api-docs/restaurants/$publicId/reservations",
		featureFlag: "table_reservation",
	},
	{
		id: "surprise-mechanics",
		title: "Surprise Mechanics",
		description:
			"Explore API endpoints for lucky draws and customer engagement mechanics.",
		icon: Sparkles,
		to: "/api-docs/restaurants/$publicId/surprise-mechanics",
		featureFlag: "surprise_mechanics",
	},
	*/
];

export function useApiDocsDomains(publicId: string) {
	const { features } = usePublicRestaurantFeatures(publicId);

	return useMemo(() => {
		return API_DOCS_DOMAINS.filter((domain) => {
			if (!domain.featureFlag) return true;
			return features.some((f) => f.feature === domain.featureFlag);
		});
	}, [features]);
}
