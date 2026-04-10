import { ChevronDown, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Heading } from "@/components/ui/heading";
import { cn } from "@/lib/utils";

export type FormNavItem = {
	id: string;
	title: string;
	icon: LucideIcon;
};

interface FormLayoutProps {
	items: FormNavItem[];
	activeId: string;
	onActiveIdChange: (id: string) => void;
	headerActions?: ReactNode;
	sidebarFooter?: ReactNode;
	children: ReactNode;
}

export function FormLayout({
	items,
	activeId,
	onActiveIdChange,
	headerActions,
	children,
}: FormLayoutProps) {
	const activeItem = items.find((item) => item.id === activeId) || items[0];

	return (
		<div className="flex h-full flex-col md:flex-row">
			{/* Sidebar Navigation */}
			<aside className="w-full p-4 md:w-64 md:px-8 md:py-0 lg:w-80">
				{/* Mobile Nav Dropdown */}
				<div className="md:hidden">
					<DropdownMenu>
						<DropdownMenuTrigger className="flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 font-medium text-sm ring-offset-background hover:bg-accent hover:text-accent-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2">
							<span className="flex items-center gap-2">
								<activeItem.icon className="size-4" />
								{activeItem.title}
							</span>
							<ChevronDown className="size-4 opacity-50" />
						</DropdownMenuTrigger>
						<DropdownMenuContent className="w-(--anchor-width) p-1">
							{items.map((item) => (
								<DropdownMenuItem
									key={item.id}
									onSelect={() => onActiveIdChange(item.id)}
									className={cn(
										"flex w-full cursor-pointer items-center gap-2 rounded-sm px-3 py-2",
										activeId === item.id
											? "bg-primary text-primary-foreground"
											: "hover:bg-accent",
									)}
								>
									<item.icon className="size-4" />
									{item.title}
								</DropdownMenuItem>
							))}
						</DropdownMenuContent>
					</DropdownMenu>
				</div>

				{/* Desktop Sidebar Nav */}
				<nav className="hidden space-y-1 md:block md:pt-10">
					{items.map((item) => (
						<button
							key={item.id}
							type="button"
							onClick={() => onActiveIdChange(item.id)}
							className={cn(
								"group flex w-full items-center gap-3 rounded-lg px-3 py-2 font-medium text-sm outline-none transition-all duration-200",
								activeId === item.id
									? "bg-primary text-primary-foreground shadow-md shadow-primary/20"
									: "text-muted-foreground hover:bg-primary/10 hover:text-primary",
							)}
						>
							<item.icon
								className={cn(
									"size-4 shrink-0 transition-colors",
									activeId === item.id
										? "text-primary-foreground"
										: "text-muted-foreground group-hover:text-primary",
								)}
							/>
							{item.title}
						</button>
					))}
				</nav>
			</aside>

			{/* Main Content Area */}
			<main className="flex-1 overflow-y-auto p-4 md:px-8 md:py-0 lg:px-12">
				<div className="mx-auto max-w-4xl space-y-10">
					<div className="pb-4">
						<Heading
							title={activeItem.title}
							description={
								activeItem.id === "general"
									? "Manage core details and operational status."
									: activeItem.id === "labels"
										? "Define custom categorization tags for this restaurant."
										: "Enable or disable specialized features for this restaurant."
							}
							icon={activeItem.icon}
						>
							{headerActions}
						</Heading>
					</div>

					<div className="pt-2">{children}</div>
				</div>
			</main>
		</div>
	);
}
