import { Link, useRouterState } from "@tanstack/react-router";
import { ChevronLeft, LayoutDashboard } from "lucide-react";
import { Fragment } from "react";
import { MobileBottomNav } from "@/components/navigation/mobile-bottom-nav";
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
	"/manage-user": "Manage User",
	"/settings/api-keys": "API Keys",
	"/settings/preferences": "Preferences",
	"/settings/profile": "Profile Settings",
	"/settings/user-sessions": "Browser Sessions",
};

function normalizePathname(pathname: string) {
	if (pathname.length > 1 && pathname.endsWith("/")) {
		return pathname.slice(0, -1);
	}

	return pathname;
}

function findParentBreadcrumb(
	items: Array<{ label: string; link?: string | null }>,
) {
	for (let index = items.length - 2; index >= 0; index--) {
		const item = items[index];
		if (item?.link) {
			return item;
		}
	}

	return null;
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
	const isDashboardPage = normalizedPathname === "/dashboard";
	const parentBreadcrumb = findParentBreadcrumb(currentBreadcrumbs);
	const mobileBackItem =
		parentBreadcrumb ??
		(normalizedPathname !== "/dashboard"
			? { label: dashboardLabel, link: "/dashboard" }
			: null);

	return (
		<SidebarProvider className="bg-muted/50">
			<AppSidebar variant="sidebar" collapsible="icon" />
			<SidebarInset>
				<header className="sticky top-0 z-10 flex h-auto min-h-[5.25rem] shrink-0 items-center border-b bg-background/95 pt-[calc(0.5rem+env(safe-area-inset-top))] backdrop-blur supports-[backdrop-filter]:bg-background/60 lg:h-14 lg:min-h-0 lg:pt-0 lg:transition-[width,height] lg:ease-linear lg:group-has-data-[collapsible=icon]/sidebar-wrapper:h-12">
					<div className="flex w-full min-w-0 items-center gap-2 lg:gap-4">
						<SidebarTrigger className="ml-2.5 hidden text-muted-foreground transition-colors hover:text-foreground lg:flex" />
						<div className="min-w-0 flex-1 py-1.5 lg:hidden">
							{mobileBackItem?.link ? (
								<>
									<div className="mx-1 px-4">
										<Link
											to={mobileBackItem.link}
											className="text-muted-foreground hover:text-foreground inline-flex min-h-8 items-center gap-1 text-sm font-medium transition-colors"
										>
											<ChevronLeft className="size-4" />
											<span>Back</span>
										</Link>
									</div>
									<div
										aria-hidden="true"
										className="h-1 w-full border-b border-border/60"
									/>
								</>
							) : null}
							<div className="-mx-1 overflow-x-auto px-8 py-1.5 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
								<nav aria-label="breadcrumb">
									<ol className="text-muted-foreground inline-flex w-max items-center gap-1 whitespace-nowrap text-xs">
										{currentBreadcrumbs.map((breadcrumb, index) => {
											const isLast = index === currentBreadcrumbs.length - 1;
											const isDashboardBreadcrumb =
												isDashboardPage &&
												isLast &&
												breadcrumb.label === "Dashboard";

											return (
												<Fragment
													// biome-ignore lint/suspicious/noArrayIndexKey: Breadcrumbs are ordered and index is a stable key here
													key={`${breadcrumb.label}-${index}`}
												>
													{index > 0 ? (
														<li
															aria-hidden="true"
															className="px-0.5 text-muted-foreground/40"
														>
															/
														</li>
													) : null}
													<li>
														{isLast || !breadcrumb.link ? (
															isDashboardBreadcrumb ? (
																<span className="inline-flex items-center gap-1.5 text-sm font-semibold text-foreground">
																	<LayoutDashboard className="size-4 text-muted-foreground/70" />
																	<span>{breadcrumb.label}</span>
																</span>
															) : (
																<span className="font-semibold text-foreground">
																	{breadcrumb.label}
																</span>
															)
														) : (
															<Link
																to={breadcrumb.link}
																className="hover:text-foreground transition-colors"
															>
																{breadcrumb.label}
															</Link>
														)}
													</li>
												</Fragment>
											);
										})}
									</ol>
								</nav>
							</div>
						</div>
						<div className="hidden lg:block px-4">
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
					</div>
				</header>

				<div className="flex flex-1 flex-col gap-4 p-4 pb-[calc(7rem+env(safe-area-inset-bottom))] pt-4 lg:pb-4">
					{children}
				</div>
			</SidebarInset>
			<MobileBottomNav />
		</SidebarProvider>
	);
}
