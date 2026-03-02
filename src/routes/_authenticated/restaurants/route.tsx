import { createFileRoute, Outlet } from "@tanstack/react-router";
import { DataTableSkeleton } from "@/components/data-table/skeleton";
import { Main } from "@/components/layout/main";
import { Skeleton } from "@/components/ui/skeleton";

export const Route = createFileRoute("/_authenticated/restaurants")({
	ssr: false,
	pendingMs: 0,
	pendingComponent: RestaurantsPending,
	component: RouteComponent,
});

function RestaurantsPending() {
	return (
		<Main className="flex flex-col gap-6">
			<div className="flex items-center justify-between">
				<Skeleton className="h-7 w-40" />
				<Skeleton className="h-9 w-28" />
			</div>
			<DataTableSkeleton />
		</Main>
	);
}

function RouteComponent() {
	return <Outlet />;
}
