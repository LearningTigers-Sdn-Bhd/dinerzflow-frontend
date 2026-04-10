import { Link, useLocation } from "@tanstack/react-router";
import { BarChart2 } from "lucide-react";
import { Heading } from "@/components/ui/heading";
import { cn } from "@/lib/utils";

interface AnalyticsLayoutProps {
	children: React.ReactNode;
	restaurantPublicId: string;
}

export function AnalyticsLayout({
	children,
	restaurantPublicId,
}: AnalyticsLayoutProps) {
	const location = useLocation();
	const basePath = `/restaurants/${restaurantPublicId}/analytics`;

	const tabs = [
		{
			name: "Overview",
			href: basePath,
			isActive:
				location.pathname === basePath ||
				location.pathname === `${basePath}/` ||
				location.pathname === basePath.replace(/\/$/, ""),
		},
		{
			name: "Vouchers",
			href: `${basePath}/vouchers`,
			isActive: location.pathname.startsWith(`${basePath}/vouchers`),
		},
	];

	return (
		<div className="flex h-full w-full max-w-7xl flex-col gap-8">
			<Heading
				title="Analytics"
				description="Monitor your restaurant's performance and marketing campaigns."
				icon={BarChart2}
			/>

			<div className="border-border/60 border-b">
				<nav className="-mb-px flex space-x-8" aria-label="Tabs">
					{tabs.map((tab) => (
						<Link
							key={tab.name}
							to={tab.href}
							className={cn(
								"whitespace-nowrap border-b-2 px-1 py-4 font-medium text-sm transition-all duration-200",
								tab.isActive
									? "border-primary text-primary shadow-[0_1px_0_0_currentColor]"
									: "border-transparent text-muted-foreground hover:border-border hover:text-foreground",
							)}
						>
							{tab.name}
						</Link>
					))}
				</nav>
			</div>

			<div className="flex-1">{children}</div>
		</div>
	);
}
