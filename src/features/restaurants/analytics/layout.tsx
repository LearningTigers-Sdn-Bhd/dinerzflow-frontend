import { Link, useLocation } from "@tanstack/react-router";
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
			isActive: location.pathname === basePath,
		},
		{
			name: "Vouchers",
			href: `${basePath}/vouchers`,
			isActive: location.pathname.startsWith(`${basePath}/vouchers`),
		},
	];

	return (
		<div className="flex flex-col h-full gap-6 w-full max-w-6xl mx-auto p-4 sm:p-6 lg:p-8">
			<div>
				<h1 className="text-3xl font-bold tracking-tight">Analytics</h1>
				<p className="text-muted-foreground mt-2">
					Monitor your restaurant's performance and marketing campaigns.
				</p>
			</div>

			<div className="border-b">
				<nav className="-mb-px flex space-x-8" aria-label="Tabs">
					{tabs.map((tab) => (
						<Link
							key={tab.name}
							to={tab.href}
							className={cn(
								tab.isActive
									? "border-primary text-primary"
									: "border-transparent text-muted-foreground hover:border-gray-300 hover:text-foreground",
								"whitespace-nowrap border-b-2 py-4 px-1 text-sm font-medium",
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
