import { useSuspenseQuery } from "@tanstack/react-query";
import {
	publicRestaurantQueryOptions,
	restaurantQueryOptions,
} from "@/server/api/restaurants";

export function useRestaurantFeatures(publicId: string) {
	const { data: response } = useSuspenseQuery(restaurantQueryOptions(publicId));

	const restaurant = response?.data;
	const features = restaurant?.features || [];

	const isTableReservationEnabled = features.some(
		(f: { feature: string }) => f.feature === "table_reservation",
	);
	const isSurpriseMechanicsEnabled = features.some(
		(f: { feature: string }) => f.feature === "surprise_mechanics",
	);
	const isExposeApiDocsEnabled = features.some(
		(f: { feature: string }) => f.feature === "expose_api_docs",
	);

	return {
		isTableReservationEnabled,
		isSurpriseMechanicsEnabled,
		isExposeApiDocsEnabled,
		features,
	};
}

export function usePublicRestaurantFeatures(publicId: string) {
	const { data: response } = useSuspenseQuery(
		publicRestaurantQueryOptions(publicId),
	);

	const restaurant = response?.data;
	const features = restaurant?.features || [];

	const isTableReservationEnabled = features.some(
		(f: { feature: string }) => f.feature === "table_reservation",
	);
	const isSurpriseMechanicsEnabled = features.some(
		(f: { feature: string }) => f.feature === "surprise_mechanics",
	);
	const isExposeApiDocsEnabled = features.some(
		(f: { feature: string }) => f.feature === "expose_api_docs",
	);

	return {
		isTableReservationEnabled,
		isSurpriseMechanicsEnabled,
		isExposeApiDocsEnabled,
		features,
	};
}
