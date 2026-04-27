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
import {
	hasRestaurantPermission,
	permissionsQueryOptions,
} from "@/server/api/permissions";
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
		const [permissions, restaurantData, sectionsData] = await Promise.all([
			context.queryClient.ensureQueryData(permissionsQueryOptions),
			context.queryClient.ensureQueryData({
				...restaurantQueryOptions(params.publicId),
				staleTime: 5 * 60 * 1000,
			}),
			context.queryClient.ensureQueryData({
				...sectionsQueryOptions(params.publicId),
				staleTime: 5 * 60 * 1000,
			}),
		]);

		if (
			!hasRestaurantPermission(
				permissions,
				params.publicId,
				"feature:table_reservation",
			)
		) {
			throw redirect({
				to: "/restaurants/$publicId",
				params: { publicId: params.publicId },
			});
		}

		if (
			!hasRestaurantPermission(
				permissions,
				params.publicId,
				"reservations:view",
			)
		) {
			throw redirect({
				to: "/restaurants/$publicId",
				params: { publicId: params.publicId },
			});
		}

		// Proactive redirect if section_id is missing or invalid
		const sections = sectionsData.data;
		const isValidSection = sections.some((s) => s.id === search.section_id);

		let activeSectionId = search.section_id;

		if (!search.section_id || !isValidSection) {
			const fallbackId = sections[0]?.id;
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
		<div className="space-y-4 p-10 text-center">
			<h2 className="font-bold text-xl">Failed to load reservations</h2>
			<p className="text-muted-foreground">{error.message}</p>
			<button
				type="button"
				onClick={reset}
				className="rounded-md bg-rose-600 px-4 py-2 text-white"
			>
				Try again
			</button>
		</div>
	),
	pendingComponent: () => (
		<div className="flex h-full flex-col items-center justify-center gap-4 py-20">
			<div className="size-10 animate-spin rounded-full border-4 border-rose-600 border-t-transparent" />
			<p className="font-medium text-muted-foreground text-sm">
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
