import { Link, useMatchRoute } from "@tanstack/react-router";
import {
	ChefHat,
	LayoutGrid,
	LogOut,
	Maximize,
	Minimize,
	ReceiptText,
	Wallet,
} from "lucide-react";
import { type ReactNode, useEffect } from "react";
import { useAuth } from "@/components/provider/auth-provider";
import { Button, buttonVariants } from "@/components/ui/button";
import { usePermissions } from "@/hooks/use-permissions";
import { posRestaurantIds } from "@/server/api/permissions";
import type { Restaurant } from "@/server/api/restaurants/schema";
import { LAST_RESTAURANT, writeSetting } from "./device";
import {
	enterFullscreen,
	exitFullscreen,
	useFullscreen,
} from "./use-fullscreen";
import { useOffline, useOfflineReady } from "./use-offline";
import { useShiftPrompt } from "./use-open-shift";
import { usePosLive } from "./use-pos-live";
import { usePosRegister } from "./use-pos-register";

const SCREENS = [
	{ name: "Tables", to: "/pos/$publicId", icon: LayoutGrid },
	{ name: "Kitchen", to: "/pos/$publicId/kitchen", icon: ChefHat },
	{ name: "Orders", to: "/pos/$publicId/orders", icon: ReceiptText },
	{ name: "Shift", to: "/pos/$publicId/shift", icon: Wallet },
] as const;

/** The whole window is the till, and it belongs to one restaurant. */
export function TillLayout({
	restaurant,
	children,
}: {
	restaurant: Restaurant;
	children: ReactNode;
}) {
	const publicId = restaurant.id;
	const { session } = useAuth();
	const { permissions } = usePermissions();
	const { register } = usePosRegister(publicId);
	const fullscreen = useFullscreen();
	const hasChoice = posRestaurantIds(permissions).length > 1;
	const matchRoute = useMatchRoute();
	const { isOffline, pending } = useOffline(publicId);
	useOfflineReady(restaurant);
	usePosLive(publicId);
	// The kitchen screen needs no shift, so only selling asks for one.
	useShiftPrompt(publicId, Boolean(matchRoute({ to: "/pos/$publicId" })));

	useEffect(() => writeSetting(LAST_RESTAURANT, publicId), [publicId]);

	return (
		<div className="flex h-dvh flex-col bg-muted/40">
			<header className="flex shrink-0 items-center gap-2 border-b bg-background px-3 py-2 lg:gap-4">
				<div className="min-w-0 lg:w-56">
					<p className="truncate font-bold leading-tight">{restaurant.name}</p>
					<p className="truncate text-muted-foreground text-xs">
						{[register?.name, session?.name || session?.email]
							.filter(Boolean)
							.join(" · ")}
					</p>
				</div>
				<nav className="flex flex-1 justify-center gap-1" aria-label="Till">
					{SCREENS.map((screen) => (
						<Link
							key={screen.name}
							to={screen.to}
							params={{ publicId }}
							aria-label={screen.name}
							activeOptions={{ exact: true, includeSearch: false }}
							className="flex h-11 items-center gap-2 rounded-lg px-3 font-medium text-sm outline-none transition-colors focus-visible:ring-3 focus-visible:ring-ring/50 lg:px-5"
							activeProps={{ className: "bg-primary text-primary-foreground" }}
							inactiveProps={{
								className: "text-muted-foreground hover:bg-muted",
							}}
						>
							<screen.icon className="size-5" />
							<span className="hidden md:inline">{screen.name}</span>
						</Link>
					))}
				</nav>
				<div className="flex justify-end gap-2 lg:w-56">
					{fullscreen.isSupported && (
						<Button
							variant="outline"
							className="h-11 px-3"
							aria-label={fullscreen.isOn ? "Leave full screen" : "Full screen"}
							onClick={fullscreen.isOn ? exitFullscreen : enterFullscreen}
						>
							{fullscreen.isOn ? <Minimize /> : <Maximize />}
							<span className="hidden lg:inline">
								{fullscreen.isOn ? "Window" : "Full screen"}
							</span>
						</Button>
					)}
					<Link
						to={hasChoice ? "/pos" : "/dashboard"}
						onClick={hasChoice ? undefined : exitFullscreen}
						aria-label="Exit till"
						className={buttonVariants({
							variant: "ghost",
							className: "h-11 px-3",
						})}
					>
						<LogOut />
						<span className="hidden lg:inline">Exit</span>
					</Link>
				</div>
			</header>
			{isOffline && (
				<div className="flex shrink-0 flex-wrap items-center gap-3 border-b bg-warning/20 px-4 py-2 text-sm">
					<p className="mr-auto" role="status">
						<b>No connection.</b> Open tables wait until it is back. New sales
						at the counter still work.
					</p>
					{/* A full page load, so the saved copy opens. */}
					<a
						href={`/pos/offline/${publicId}`}
						className={buttonVariants({ className: "h-10" })}
					>
						Sell offline
					</a>
				</div>
			)}
			{!isOffline && pending.length > 0 && (
				<p
					role="status"
					className="shrink-0 border-b bg-warning/20 px-4 py-2 text-sm"
				>
					{pending.length} offline{" "}
					{pending.length === 1 ? "sale is" : "sales are"} not recorded yet.{" "}
					{pending.find(({ error }) => error)?.error}
				</p>
			)}
			<main className="min-h-0 flex-1 overflow-y-auto p-3 lg:p-4">
				{children}
			</main>
		</div>
	);
}
