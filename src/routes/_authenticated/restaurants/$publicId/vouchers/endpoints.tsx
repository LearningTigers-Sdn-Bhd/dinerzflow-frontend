import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, redirect } from "@tanstack/react-router";
import { useMemo } from "react";
import { useRestaurantPermissions } from "@/features/restaurants/hooks/use-restaurant-permissions";
import { VoucherEndpointDetailModal } from "@/features/restaurants/vouchers/api-endpoints/endpoint-detail-modal";
import { VoucherEndpointsActionsProvider } from "@/features/restaurants/vouchers/api-endpoints/endpoints-context";
import { VoucherEndpointsPage } from "@/features/restaurants/vouchers/api-endpoints/endpoints-page";
import { useBreadcrumbs } from "@/hooks/use-breadcrumbs";
import { useModal } from "@/hooks/use-modal";
import { isForbiddenOrNotFoundError } from "@/lib/http-error";
import { restaurantQueryOptions } from "@/server/api/restaurants";
import { restaurantSearchDefaults } from "@/server/api/restaurants/schema";
import { voucherEndpointListOptions } from "@/server/api/voucher-endpoints";

export const Route = createFileRoute(
	"/_authenticated/restaurants/$publicId/vouchers/endpoints",
)({
	loader: async ({ context: { queryClient }, params: { publicId } }) => {
		try {
			await Promise.all([
				queryClient.ensureQueryData(restaurantQueryOptions(publicId)),
				queryClient.ensureQueryData(voucherEndpointListOptions(publicId)),
			]);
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
