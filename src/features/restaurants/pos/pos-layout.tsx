import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { Store } from "lucide-react";
import type { ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Heading } from "@/components/ui/heading";
import { posIngredientsQueryOptions } from "@/server/api/pos";
import { enterFullscreen } from "./use-fullscreen";
import { usePosLive } from "./use-pos-live";

const TABS = [
	{ name: "Menu", path: "/menu" },
	{ name: "Promotions", path: "/promotions" },
	{ name: "Stock", path: "/stock" },
	{ name: "Purchases", path: "/purchases" },
	{ name: "Tables & QR", path: "/table-qr" },
	{ name: "Payments", path: "/payments" },
	{ name: "E-invoice", path: "/einvoice" },
	{ name: "Reports", path: "/reports" },
];

/** Back office of the POS. Selling happens in the full-screen till at /pos. */
export function PosLayout({
	publicId,
	children,
}: {
	publicId: string;
	children: ReactNode;
}) {
	usePosLive(publicId);
	const { data: ingredients = [] } = useQuery(
		posIngredientsQueryOptions(publicId),
	);
	const low = ingredients.filter((ingredient) => ingredient.is_low).length;
	const basePath: string = `/restaurants/${publicId}/pos`;

	return (
		<div className="flex w-full flex-col gap-6">
			<Heading title="POS setup" icon={Store}>
				<Link
					to="/pos/$publicId"
					params={{ publicId }}
					onClick={enterFullscreen}
					className={buttonVariants({ className: "h-10" })}
				>
					Open till
				</Link>
			</Heading>
			<nav
				className="flex gap-6 overflow-x-auto border-border/60 border-b"
				aria-label="POS setup sections"
			>
				{TABS.map((tab) => (
					<Link
						key={tab.name}
						to={basePath + tab.path}
						activeOptions={{ exact: true, includeSearch: false }}
						className="whitespace-nowrap border-b-2 px-1 py-3 font-medium text-sm transition-colors"
						activeProps={{ className: "border-primary text-primary" }}
						inactiveProps={{
							className:
								"border-transparent text-muted-foreground hover:text-foreground",
						}}
					>
						{tab.name}
						{tab.name === "Stock" && low > 0 && (
							<Badge variant="destructive" className="ml-2">
								{low} low
							</Badge>
						)}
					</Link>
				))}
			</nav>
			{children}
		</div>
	);
}
