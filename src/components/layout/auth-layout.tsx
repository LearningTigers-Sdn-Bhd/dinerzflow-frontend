import { Link, useRouterState } from "@tanstack/react-router";
import { LayoutDashboard } from "lucide-react";
import { Fragment } from "react";
import { AppSidebar } from "@/components/sidebar/app-sidebar";
import {
	Breadcrumb,
	BreadcrumbItem,
	BreadcrumbLink,
	BreadcrumbList,
	BreadcrumbPage,
	BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import {
	SidebarInset,
	SidebarProvider,
	SidebarTrigger,
} from "@/components/ui/sidebar";
import { useBreadcrumbsList } from "@/store/breadcrumbs-store";

const breadcrumbPageMap: Record<string, string> = {
	"/dashboard": "Dashboard",
	"/settings/profile": "Profile Settings",
	"/settings/user-sessions": "Browser Sessions",
	"/staff/intakes": "Manage Intakes",
	"/staff/manage-lecturers": "Manage Lecturers",
	"/staff/manage-students": "Manage Students",
	"/kpi/academics": "Manage Academics",
	"/kpi/academics/analytics": "Academic Analytics",
	"/kpi/records": "KPI Achievements",
	"/kpi/records/analytics": "KPI Analytics",
	"/kpi/target": "Manage KPI Target",
	"/kpi/target/edit": "Edit KPI Target",
	"/kpi/challenges": "Manage Challenges",
	"/mentorship/manage-student": "Manage Mentees",
	"/mentorship/assign-student": "Assign Students",
};

function normalizePathname(pathname: string) {
	if (pathname.length > 1 && pathname.endsWith("/")) {
		return pathname.slice(0, -1);
	}

	return pathname;
}

export default function AuthLayout({
	children,
}: {
	children: React.ReactNode;
}) {
	const breadcrumbs = useBreadcrumbsList();
	const pathname = useRouterState({
		select: (state) => state.location.pathname,
	});
	const normalizedPathname = normalizePathname(pathname);
	const dashboardLabel = "Dashboard";
	const fallbackBreadcrumbs =
		normalizedPathname === "/dashboard"
			? [{ label: dashboardLabel, link: null }]
			: [
					{ label: dashboardLabel, link: "/dashboard" },
					{
						label: breadcrumbPageMap[normalizedPathname] ?? "Workspace",
						link: null,
					},
				];

	const currentBreadcrumbs =
		breadcrumbs.length > 0 ? breadcrumbs : fallbackBreadcrumbs;

	return (
		<SidebarProvider className="bg-muted/50">
			<AppSidebar variant="sidebar" collapsible="icon" />
			<SidebarInset>
				<header className="sticky top-0 z-10 flex h-14 shrink-0 items-center border-b bg-background/95 px-4 backdrop-blur transition-[width,height] ease-linear supports-[backdrop-filter]:bg-background/60 group-has-data-[collapsible=icon]/sidebar-wrapper:h-12">
					<div className="flex items-center gap-4">
						<SidebarTrigger className="-ml-1.5 text-muted-foreground transition-colors hover:text-foreground" />
						<Breadcrumb>
							<BreadcrumbList className="gap-1.5 sm:gap-2">
								{currentBreadcrumbs.map((breadcrumb, index) => {
									const isLast = index === currentBreadcrumbs.length - 1;
									const isDashboard = breadcrumb.label === "Dashboard";

									return (
										<Fragment
											// biome-ignore lint/suspicious/noArrayIndexKey: Breadcrumbs are ordered and index is a stable key here
											key={`${breadcrumb.label}-${index}`}
										>
											{index > 0 ? (
												<BreadcrumbSeparator className="text-muted-foreground/30">
													<span className="select-none text-xs font-light">
														/
													</span>
												</BreadcrumbSeparator>
											) : null}
											<BreadcrumbItem>
												{isLast || !breadcrumb.link ? (
													<BreadcrumbPage className="flex items-center gap-2 font-semibold tracking-tight text-foreground">
														{isDashboard && (
															<LayoutDashboard className="size-3.5 text-muted-foreground/70" />
														)}
														<span>{breadcrumb.label}</span>
													</BreadcrumbPage>
												) : (
													<BreadcrumbLink
														className="flex items-center gap-2 text-sm font-medium text-muted-foreground/80 transition-colors hover:text-foreground"
														render={<Link to={breadcrumb.link} />}
													>
														{isDashboard && (
															<LayoutDashboard className="size-3.5 text-muted-foreground/60" />
														)}
														<span>{breadcrumb.label}</span>
													</BreadcrumbLink>
												)}
											</BreadcrumbItem>
										</Fragment>
									);
								})}
							</BreadcrumbList>
						</Breadcrumb>
					</div>
				</header>

				<div className="flex flex-1 flex-col gap-4 p-4 pt-4">{children}</div>
			</SidebarInset>
		</SidebarProvider>
	);
}
