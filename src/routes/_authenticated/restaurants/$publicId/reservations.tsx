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
	reservationSearchSchema,
	reservationStripDefaults,
} from "@/features/restaurants/table-reservations";
import { useBreadcrumbs } from "@/hooks/use-breadcrumbs";
import { restaurantQueryOptions } from "@/server/api/restaurants";
import {
	sectionsQueryOptions,
	tablesQueryOptions,
} from "@/server/api/table-planning";
import { reservationsListQueryOptions } from "@/server/api/table-reservations";

export const Route = createFileRoute(
	"/_authenticated/restaurants/$publicId/reservations",
)({
	validateSearch: zodValidator(reservationSearchSchema),
	search: {
		middlewares: [stripSearchParams(reservationStripDefaults)],
	},
	loaderDeps: ({ search }) => ({ search }),
	loader: async ({ context, params, deps: { search } }) => {
		const [restaurantData, sectionsData] = await Promise.all([
			context.queryClient.ensureQueryData({
				...restaurantQueryOptions(params.publicId),
				staleTime: 5 * 60 * 1000,
			}),
			context.queryClient.ensureQueryData({
				...sectionsQueryOptions(params.publicId),
				staleTime: 5 * 60 * 1000,
			}),
		]);

		const features = restaurantData.data.features || [];
		const isEnabled = features.some((f) => f.feature === "table_reservation");

		if (!isEnabled) {
			throw redirect({
				to: "/restaurants/$publicId",
				params: { publicId: params.publicId },
			});
		}

		// Proactive redirect if section_id is missing or invalid
		const sections = sectionsData.data;
		const isValidSection = sections.some(
			(s) => s.public_id === search.section_id,
		);

		let activeSectionId = search.section_id;

		if (!search.section_id || !isValidSection) {
			const fallbackId = sections[0]?.public_id;
			if (fallbackId) {
				activeSectionId = fallbackId;
				throw redirect({
					to: Route.fullPath,
					params,
					search: (prev) => ({ ...prev, section_id: fallbackId }),
					replace: true,
				});
			}
		}

		// Prime tables and reservations
		if (activeSectionId) {
			await Promise.all([
				context.queryClient.ensureQueryData(
					tablesQueryOptions(
						params.publicId,
						activeSectionId,
						search.date,
						search.shift,
					),
				),
				context.queryClient.ensureQueryData(
					reservationsListQueryOptions(params.publicId, {
						date: search.date,
						section_id: activeSectionId,
						shift: search.shift,
					}),
				),
			]);
		}

		return {
			restaurant: restaurantData.data,
		};
	},
	head: ({ loaderData }) => ({
		meta: [
			{
				title: `[Reservations] ${loaderData?.restaurant?.name || "Restaurant"} | DinerzFlow`,
			},
		],
	}),
	component: ReservationsRouteComponent,
	errorComponent: ({ error, reset }) => (
		<div className="p-10 text-center space-y-4">
			<h2 className="text-xl font-bold">Failed to load reservations</h2>
			<p className="text-muted-foreground">{error.message}</p>
			<button
				type="button"
				onClick={reset}
				className="px-4 py-2 bg-rose-600 text-white rounded-md"
			>
				Try again
			</button>
		</div>
	),
	pendingComponent: () => (
		<div className="h-full flex flex-col items-center justify-center gap-4 py-20">
			<div className="size-10 rounded-full border-4 border-rose-600 border-t-transparent animate-spin" />
			<p className="text-sm font-medium text-muted-foreground">
				Preparing reservations dashboard...
			</p>
		</div>
	),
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
