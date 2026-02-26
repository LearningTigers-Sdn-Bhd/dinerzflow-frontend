import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, redirect } from "@tanstack/react-router";
import { Suspense } from "react";
import { DataTableSkeleton } from "@/components/data-table";
import { Main } from "@/components/layout/main";
import { useRestaurantPermissions } from "@/features/restaurants/hooks/use-restaurant-permissions";
import { vouchersTableConfig } from "@/features/restaurants/vouchers/data/control";
import { VouchersHeader } from "@/features/restaurants/vouchers/vouchers-header";
import { VouchersTable } from "@/features/restaurants/vouchers/vouchers-table";
import { useBreadcrumbs } from "@/hooks/use-breadcrumbs";
import { restaurantQueryOptions } from "@/server/api/restaurants/queries";
import { restaurantSearchDefaults } from "@/server/api/restaurants/schema";
import { vouchersListQueryOptions } from "@/server/api/vouchers/queries";
import { voucherSearchSchema } from "@/server/api/vouchers/schema";

export const Route = createFileRoute(
	"/_authenticated/restaurants/$publicId/vouchers",
)({
	validateSearch: (search) => voucherSearchSchema.parse(search),
	loaderDeps: ({ search }) => ({ search }),
	loader: async ({ context, params, deps }) => {
		try {
			await Promise.all([
				context.queryClient.ensureQueryData(
					restaurantQueryOptions(params.publicId),
				),
				context.queryClient.ensureQueryData(
					vouchersListQueryOptions(params.publicId, deps.search),
				),
			]);
		} catch (error) {
			if (
				error &&
				typeof error === "object" &&
				"status" in error &&
				(error.status === 403 || error.status === 404)
			) {
				throw redirect({
					to: "/restaurants",
					search: restaurantSearchDefaults,
				});
			}
			throw error;
		}
	},
	component: VouchersPageComponent,
});

function VouchersPageComponent() {
	const { publicId } = Route.useParams();
	const search = Route.useSearch();

	const { data: restaurantResponse } = useSuspenseQuery(
		restaurantQueryOptions(publicId),
	);
	const restaurant = restaurantResponse.data;

	const { data: vouchersData } = useSuspenseQuery(
		vouchersListQueryOptions(publicId, search),
	);

	const permissions = useRestaurantPermissions(restaurant);

	useBreadcrumbs([
		{ label: "Dashboard", link: "/dashboard" },
		{ label: "Restaurants", link: "/restaurants" },
		{ label: restaurant.name, link: `/restaurants/${publicId}` },
		{ label: "Vouchers", link: null },
	]);

	if (!permissions.canViewVouchers) {
		throw redirect({
			to: "/restaurants/$publicId",
			params: { publicId },
		});
	}

	return (
		<Main className="flex flex-col gap-6">
			<VouchersHeader
				restaurantId={publicId}
				canCreate={permissions.canCreateVouchers}
			/>

			<Suspense
				fallback={<DataTableSkeleton {...vouchersTableConfig.skeleton} />}
			>
				<VouchersTable
					restaurantId={publicId}
					data={vouchersData.data}
					search={search}
					pageCount={vouchersData.meta.totalPages}
					permissions={permissions}
				/>
			</Suspense>
		</Main>
	);
}
