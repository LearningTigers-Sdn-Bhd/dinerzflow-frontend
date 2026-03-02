import { Link, useMatchRoute } from "@tanstack/react-router";
import {
	ChevronDown,
	ContactRound,
	LayoutDashboard,
	Ticket,
	Users,
} from "lucide-react";
import { useMemo } from "react";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

export function RestaurantsLayout({
	publicId,
	children,
}: {
	publicId: string;
	children: React.ReactNode;
}) {
	const matchRoute = useMatchRoute();

	const navItems = useMemo(
		() => [
			{
				title: "Overview",
				href: `/restaurants/${publicId}`,
				icon: LayoutDashboard,
			},
			{
				title: "Team",
				href: `/restaurants/${publicId}/team`,
				icon: Users,
			},
			{
				title: "Customers",
				href: `/restaurants/${publicId}/customers`,
				icon: ContactRound,
			},
			{
				title: "Vouchers",
				href: `/restaurants/${publicId}/vouchers`,
				icon: Ticket,
			},
		],
		[publicId],
	);

	const activeItem =
		navItems.find((item) =>
			matchRoute({
				to: item.href,
				fuzzy: item.href === `/restaurants/${publicId}`,
			}),
		) || navItems[0];

	return (
		<div className="flex flex-col gap-8 py-6">
			{/* Mobile Nav */}
			<div className="md:hidden">
				<DropdownMenu>
					<DropdownMenuTrigger className="border-border bg-background hover:bg-muted hover:text-foreground dark:bg-input/30 dark:border-input dark:hover:bg-input/50 aria-expanded:bg-muted aria-expanded:text-foreground shadow-xs inline-flex h-9 w-full items-center justify-between rounded-md border px-2.5 text-sm font-medium">
						<span className="flex items-center gap-2">
							<activeItem.icon className="size-4" />
							{activeItem.title}
						</span>
						<ChevronDown className="size-4 opacity-50" />
					</DropdownMenuTrigger>
					<DropdownMenuContent
						className="w-(--anchor-width) p-1 flex flex-col gap-1"
						sideOffset={8}
					>
						{navItems.map((item) => (
							<DropdownMenuItem key={item.href} className="p-0">
								<Link
									to={item.href}
									className={cn(
										"flex w-full items-center px-3 py-2 cursor-pointer rounded-md transition-colors",
										matchRoute({ to: item.href, fuzzy: false })
											? "bg-primary text-primary-foreground"
											: "hover:bg-accent",
									)}
								>
									<item.icon className="mr-2 size-4" />
									{item.title}
								</Link>
							</DropdownMenuItem>
						))}
					</DropdownMenuContent>
				</DropdownMenu>
			</div>

			<div className="grid grid-cols-1 gap-10 md:grid-cols-5">
				{/* Desktop Sidebar Nav */}
				<aside className="hidden md:block md:col-span-1">
					<nav className="flex flex-col gap-1">
						{navItems.map((item) => (
							<Link
								key={item.href}
								to={item.href}
								activeOptions={{ exact: true }}
								className={cn(
									"group flex items-center gap-3 rounded-lg px-3 py-1.5 text-sm font-medium transition-all duration-200",
								)}
								activeProps={{
									className:
										"bg-primary text-primary-foreground shadow-md shadow-primary/20",
								}}
								inactiveProps={{
									className:
										"text-muted-foreground hover:bg-primary/10 hover:text-primary",
								}}
							>
								{({ isActive }) => (
									<>
										<item.icon
											className={cn(
												"size-4 transition-colors",
												isActive
													? "text-primary-foreground"
													: "text-muted-foreground group-hover:text-primary",
											)}
										/>
										{item.title}
									</>
								)}
							</Link>
						))}
					</nav>
				</aside>

				{/* Main Content */}
				<main className="md:col-span-4">{children}</main>
			</div>
		</div>
	);
}
