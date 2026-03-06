import { useSuspenseQuery } from "@tanstack/react-query";
import {
	createFileRoute,
	redirect,
	stripSearchParams,
} from "@tanstack/react-router";
import { zodValidator } from "@tanstack/zod-adapter";
import { useMemo } from "react";
import {
	ReservationsPage,
	reservationSearchDefaults,
	reservationSearchSchema,
} from "@/features/restaurants/table-reservations";
import { useBreadcrumbs } from "@/hooks/use-breadcrumbs";
import { restaurantQueryOptions } from "@/server/api/restaurants";
import { sectionsQueryOptions } from "@/server/api/table-planning";

export const Route = createFileRoute(
	"/_authenticated/restaurants/$publicId/reservations",
)({
	validateSearch: zodValidator(reservationSearchSchema),
	search: {
		middlewares: [stripSearchParams(reservationSearchDefaults)],
	},
	loaderDeps: ({ search }) => ({ search }),
	loader: async ({ context, params }) => {
		const restaurantData = await context.queryClient.ensureQueryData(
			restaurantQueryOptions(params.publicId),
		);

		const features = restaurantData.data.features || [];
		const isEnabled = features.some((f) => f.feature === "table_reservation");

		if (!isEnabled) {
			throw redirect({
				to: "/restaurants/$publicId",
				params: { publicId: params.publicId },
			});
		}

		await context.queryClient.ensureQueryData(
			sectionsQueryOptions(params.publicId),
		);
	},
	component: ReservationsRouteComponent,
});

function ReservationsRouteComponent() {
	const { publicId } = Route.useParams();
	const search = Route.useSearch();
	const navigate = Route.useNavigate();

	const { data: restaurantData } = useSuspenseQuery(
		restaurantQueryOptions(publicId),
	);
	const restaurant = restaurantData.data;

	const breadcrumbs = useMemo(
		() => [
			{ label: "Dashboard", link: "/dashboard" },
			{ label: "Restaurants", link: "/restaurants" },
			{ label: restaurant.name, link: `/restaurants/${publicId}` },
			{ label: "Reservations", link: null },
		],
		[restaurant.name, publicId],
	);
	useBreadcrumbs(breadcrumbs);

	const onSearchChange = (
		updates: Partial<typeof search>,
		options?: { replace?: boolean },
	) => {
		navigate({
			search: (prev) => ({ ...prev, ...updates }),
			replace: options?.replace,
		});
	};

	return (
		<ReservationsPage
			publicId={publicId}
			restaurant={restaurant}
			search={search}
			onSearchChange={onSearchChange}
		/>
	);
}
