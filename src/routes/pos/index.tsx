import { createFileRoute, redirect } from "@tanstack/react-router";
import { TillPicker } from "@/features/restaurants/pos/till-picker";
import {
	permissionsQueryOptions,
	posRestaurantIds,
} from "@/server/api/permissions";

export const Route = createFileRoute("/pos/")({
	loader: async ({ context }) => {
		const ids = posRestaurantIds(
			await context.queryClient.ensureQueryData(permissionsQueryOptions),
		);
		if (ids.length === 1) {
			throw redirect({
				to: "/pos/$publicId",
				params: { publicId: ids[0] },
				replace: true,
			});
		}
	},
	component: TillPicker,
});
