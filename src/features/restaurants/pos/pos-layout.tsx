import { Link } from "@tanstack/react-router";
import { Store } from "lucide-react";
import type { ReactNode } from "react";
import { Heading } from "@/components/ui/heading";
import { useRestaurantPermissionContext } from "@/hooks/use-permissions";
import { usePosLive } from "./use-pos-live";

const TABS = [
	{ name: "Terminal", path: "", manage: false },
	{ name: "Kitchen", path: "/kitchen", manage: false },
	{ name: "Orders", path: "/orders", manage: false },
	{ name: "Shift", path: "/shift", manage: false },
	{ name: "Menu", path: "/menu", manage: true },
	{ name: "Stock", path: "/stock", manage: true },
	{ name: "Table QR", path: "/table-qr", manage: true },
	{ name: "E-invoice", path: "/einvoice", manage: true },
	{ name: "Reports", path: "/reports", manage: true },
];

export function PosLayout({
	publicId,
	children,
}: {
	publicId: string;
	children: ReactNode;
}) {
	const { has } = useRestaurantPermissionContext(publicId);
	const canManage = has("pos:manage");
	usePosLive(publicId);
	const basePath: string = `/restaurants/${publicId}/pos`;

	return (
		<div className="flex w-full flex-col gap-6">
			<Heading title="POS" icon={Store} />
			<nav
				className="flex gap-6 overflow-x-auto border-border/60 border-b"
				aria-label="POS sections"
			>
				{TABS.filter((tab) => canManage || !tab.manage).map((tab) => (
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
					</Link>
				))}
			</nav>
			{children}
		</div>
	);
}
