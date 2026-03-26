import { Link, useLocation } from "@tanstack/react-router";
import { ChevronDown, Key, Settings, ShieldCheck, User } from "lucide-react";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
	Tooltip,
	TooltipContent,
	TooltipProvider,
	TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

const settingsNavItems = [
	{
		title: "Profile",
		href: "/settings/profile",
		icon: User,
	},
	{
		title: "API Keys",
		href: "/settings/api-keys",
		icon: Key,
	},
	{
		title: "Browser Sessions",
		href: "/settings/user-sessions",
		icon: ShieldCheck,
	},
	{
		title: "Preferences",
		href: "/settings/preferences",
		icon: Settings,
	},
];

export default function SettingsLayout({
	children,
}: {
	children: React.ReactNode;
}) {
	const location = useLocation();

	const activeItem =
		settingsNavItems.find((item) => location.pathname.startsWith(item.href)) ||
		settingsNavItems[0];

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
						{settingsNavItems.map((item) => (
							<DropdownMenuItem key={item.href} className="p-0">
								<Link
									to={item.href}
									className={cn(
										"flex w-full items-center px-3 py-2 cursor-pointer rounded-md transition-colors",
										location.pathname.startsWith(item.href)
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

			{/* md+ layout */}
			<div className="grid grid-cols-1 gap-10 md:grid-cols-[auto_1fr]">
				{/* Sidebar Nav */}
				<aside className="hidden md:block sticky top-[calc(3.5rem+1.5rem)] self-start">
					<TooltipProvider delay={300}>
						<nav className="flex flex-col gap-1">
							{settingsNavItems.map((item) => (
								<Tooltip key={item.href}>
									<TooltipTrigger
										render={(props) => (
											<Link
												to={item.href}
												className={cn(
													"group flex items-center rounded-lg py-1.5 text-sm font-medium transition-all duration-200",
													"xl:gap-3 xl:px-3",
													"px-2 justify-center xl:justify-start",
												)}
												activeProps={{
													className:
														"bg-primary text-primary-foreground shadow-md shadow-primary/20",
												}}
												inactiveProps={{
													className:
														"text-muted-foreground hover:bg-primary/10 hover:text-primary",
												}}
												{...props}
											>
												{({ isActive }) => (
													<>
														<item.icon
															className={cn(
																"size-4 shrink-0 transition-colors",
																isActive
																	? "text-primary-foreground"
																	: "text-muted-foreground group-hover:text-primary",
															)}
														/>
														<span className="hidden xl:block">
															{item.title}
														</span>
													</>
												)}
											</Link>
										)}
									/>
									<TooltipContent side="right" className="xl:hidden">
										{item.title}
									</TooltipContent>
								</Tooltip>
							))}
						</nav>
					</TooltipProvider>
				</aside>

				{/* Main Content */}
				<main className="min-w-0">{children}</main>
			</div>
		</div>
	);
}
