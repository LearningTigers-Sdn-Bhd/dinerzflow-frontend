import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { ArrowLeft, ChevronRight, Store } from "lucide-react";
import { useSyncExternalStore } from "react";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { usePermissions } from "@/hooks/use-permissions";
import { posRestaurantIds } from "@/server/api/permissions";
import { restaurantsQueryOptions } from "@/server/api/restaurants";
import { restaurantSearchDefaults } from "@/server/api/restaurants/schema";
import { LAST_RESTAURANT, readSetting, subscribeToSettings } from "./device";
import { enterFullscreen, exitFullscreen } from "./use-fullscreen";

export function TillPicker() {
	const { permissions } = usePermissions();
	const ids = posRestaurantIds(permissions);
	const last = useSyncExternalStore(
		subscribeToSettings,
		() => readSetting(LAST_RESTAURANT),
		() => null,
	);
	// shortcut: lists the first 100 restaurants, add a search box when an account has more.
	const { data, isPending, error } = useQuery(
		restaurantsQueryOptions({ ...restaurantSearchDefaults, per_page: 100 }),
	);
	const restaurants = (data?.data ?? [])
		.filter((restaurant) => ids.includes(restaurant.id))
		.sort((a, b) => Number(b.id === last) - Number(a.id === last));

	return (
		<main className="mx-auto grid min-h-dvh max-w-3xl content-center gap-6 p-6">
			<header className="grid gap-1">
				<h1 className="font-bold text-3xl">Which restaurant?</h1>
				<p className="text-muted-foreground">
					The till stays on this restaurant until you exit.
				</p>
			</header>
			{isPending && <p className="text-muted-foreground">Loading...</p>}
			{error && <p className="text-destructive">{error.message}</p>}
			{data && restaurants.length === 0 && (
				<p className="text-muted-foreground">
					None of your restaurants use DinerzFlow POS yet. An owner can switch
					it on in the restaurant settings.
				</p>
			)}
			<ul className="grid gap-3 sm:grid-cols-2">
				{restaurants.map((restaurant) => (
					<li key={restaurant.id}>
						<Link
							to="/pos/$publicId"
							params={{ publicId: restaurant.id }}
							onClick={enterFullscreen}
							className="flex min-h-24 items-center gap-4 rounded-xl border-2 bg-card p-4 font-semibold text-lg outline-none transition-colors hover:border-primary focus-visible:border-primary"
						>
							<Store className="size-7 shrink-0 text-primary" />
							<span className="min-w-0 flex-1">{restaurant.name}</span>
							{restaurant.id === last && (
								<Badge variant="secondary">Last used</Badge>
							)}
							<ChevronRight className="shrink-0 text-muted-foreground" />
						</Link>
					</li>
				))}
			</ul>
			<Link
				to="/dashboard"
				onClick={exitFullscreen}
				className={buttonVariants({
					variant: "ghost",
					className: "h-11 justify-self-start",
				})}
			>
				<ArrowLeft /> Back to dashboard
			</Link>
		</main>
	);
}
