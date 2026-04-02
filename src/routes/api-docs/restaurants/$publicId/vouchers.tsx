import { createFileRoute } from "@tanstack/react-router";
import { useMemo } from "react";
import { VoucherEndpointDetailModal } from "@/features/api-docs/vouchers/endpoint-detail-modal";
import { VoucherEndpointsActionsProvider } from "@/features/api-docs/vouchers/endpoints-context";
import { VoucherEndpointsPage } from "@/features/api-docs/vouchers/endpoints-page";
import { useModal } from "@/hooks/use-modal";
import { publicRestaurantQueryOptions } from "@/server/api/restaurants";

export const Route = createFileRoute(
	"/api-docs/restaurants/$publicId/vouchers",
)({
	loader: async ({ context: { queryClient }, params: { publicId } }) => {
		const data = await queryClient.ensureQueryData(
			publicRestaurantQueryOptions(publicId),
		);
		return {
			restaurant: data.data,
		};
	},
	head: ({ loaderData }) => ({
		meta: [
			{
				title: `[Voucher API Docs] ${loaderData?.restaurant?.name || "Restaurant"} | DinerzFlow`,
			},
		],
	}),
	component: RouteComponent,
});

function RouteComponent() {
	const { publicId } = Route.useParams();
	const { open } = useModal();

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
						isPublic: true,
					},
				});
			},
		}),
		[open, publicId],
	);

	return (
		<VoucherEndpointsActionsProvider value={actions}>
			<VoucherEndpointsPage publicId={publicId} isPublic={true} />
		</VoucherEndpointsActionsProvider>
	);
}
