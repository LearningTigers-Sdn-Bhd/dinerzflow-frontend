import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, redirect } from "@tanstack/react-router";
import { useMemo } from "react";
import { VoucherEndpointDetailModal } from "@/features/api-docs/vouchers/endpoint-detail-modal";
import { VoucherEndpointsActionsProvider } from "@/features/api-docs/vouchers/endpoints-context";
import { VoucherEndpointsPage } from "@/features/api-docs/vouchers/endpoints-page";
import { useRestaurantPermissions } from "@/features/restaurants/hooks/use-restaurant-permissions";
import { useBreadcrumbs } from "@/hooks/use-breadcrumbs";
import { useModal } from "@/hooks/use-modal";
import { isForbiddenOrNotFoundError } from "@/lib/http-error";
import { voucherEndpointListOptions } from "@/server/api/api-docs/vouchers";
import { restaurantQueryOptions } from "@/server/api/restaurants";
import { restaurantSearchDefaults } from "@/server/api/restaurants/schema";

export const Route = createFileRoute(
	"/_authenticated/restaurants/$publicId/vouchers/endpoints",
)({
	loader: async ({ context: { queryClient }, params: { publicId } }) => {
		try {
			const [restaurantData] = await Promise.all([
				queryClient.ensureQueryData(restaurantQueryOptions(publicId)),
				queryClient.ensureQueryData(voucherEndpointListOptions(publicId)),
			]);
			return {
				restaurant: restaurantData.data,
			};
		} catch (error) {
			if (isForbiddenOrNotFoundError(error)) {
				throw redirect({
					to: "/restaurants",
					search: restaurantSearchDefaults,
				});
			}
			throw error;
		}
	},
	head: ({ loaderData }) => ({
		meta: [
			{
				title: `[Voucher Endpoints] ${loaderData?.restaurant?.name || "Restaurant"} | DinerzFlow`,
			},
		],
	}),
	component: VoucherEndpointsRouteComponent,
});

function VoucherEndpointsRouteComponent() {
	const { publicId } = Route.useParams();
	const { open } = useModal();

	const { data: restaurantData } = useSuspenseQuery(
		restaurantQueryOptions(publicId),
	);
	const restaurant = restaurantData.data;
	const permissions = useRestaurantPermissions(restaurant);

	if (!permissions.canViewVoucherEndpoints) {
		throw redirect({
			to: "/restaurants/$publicId/vouchers",
			params: { publicId },
		});
	}

	const actions = useMemo(
		() => ({
			openDetails: (slug: string) => {
				open({
					title: "Endpoint Details",
					size: "full",
					showCloseButton: true,
					Content: VoucherEndpointDetailModal,
					payload: {
						restaurantId: publicId,
						slug,
					},
				});
			},
		}),
		[open, publicId],
	);

	const breadcrumbs = useMemo(
		() => [
			{ label: "Dashboard", link: "/dashboard" },
			{ label: "Restaurants", link: "/restaurants" },
			{ label: restaurant.name, link: `/restaurants/${publicId}` },
			{
				label: "Vouchers",
				link: `/restaurants/${publicId}/vouchers`,
			},
			{ label: "API Endpoints", link: null },
		],
		[restaurant.name, publicId],
	);
	useBreadcrumbs(breadcrumbs);

	return (
		<VoucherEndpointsActionsProvider value={actions}>
			<VoucherEndpointsPage publicId={publicId} />
		</VoucherEndpointsActionsProvider>
	);
}
