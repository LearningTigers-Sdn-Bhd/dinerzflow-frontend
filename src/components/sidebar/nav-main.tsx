import { Link } from "@tanstack/react-router";
import { ChevronRight, type LucideIcon } from "lucide-react";

import {
	Collapsible,
	CollapsibleContent,
	CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
	SidebarGroup,
	SidebarGroupLabel,
	SidebarMenu,
	SidebarMenuButton,
	SidebarMenuItem,
	SidebarMenuSub,
	SidebarMenuSubButton,
	SidebarMenuSubItem,
} from "@/components/ui/sidebar";

export type NavMainItem = {
	title: string;
	url: string;
	icon?: LucideIcon;
	isActive?: boolean;
	items?: {
		title: string;
		url: string;
	}[];
};

export function NavMain({ items }: { items: NavMainItem[] }) {
	return (
		<SidebarGroup>
			<SidebarGroupLabel>Navigation</SidebarGroupLabel>
			<SidebarMenu className="gap-1">
				{items.map((item) => {
					const hasChildren = Boolean(item.items?.length);

					if (!hasChildren) {
						return (
							<SidebarMenuItem key={item.title}>
								<Link
									to={item.url}
									activeOptions={{ exact: false, includeHash: false }}
								>
									{({ isActive }) => (
										<SidebarMenuButton isActive={isActive}>
											{item.icon ? (
												<item.icon className="transition-[color,transform] duration-200 ease-linear" />
											) : null}
											<span>{item.title}</span>
										</SidebarMenuButton>
									)}
								</Link>
							</SidebarMenuItem>
						);
					}

					return (
						<Collapsible key={item.title} className="group/collapsible">
							<SidebarMenuItem>
								<CollapsibleTrigger
									render={
										<SidebarMenuButton tooltip={item.title}>
											{item.icon ? (
												<item.icon className="transition-[color,transform] duration-200 ease-linear" />
											) : null}
											<span>{item.title}</span>
											<ChevronRight className="ml-auto transition-transform duration-100 ease-linear group-data-open/collapsible:rotate-90" />
										</SidebarMenuButton>
									}
								/>
								<CollapsibleContent>
									<SidebarMenuSub className="mt-1 gap-1">
										{item.items?.map((subItem) => (
											<SidebarMenuSubItem key={subItem.title}>
												<Link to={subItem.url} activeOptions={{ exact: true }}>
													{({ isActive }) => (
														<SidebarMenuSubButton isActive={isActive}>
															<span>{subItem.title}</span>
														</SidebarMenuSubButton>
													)}
												</Link>
											</SidebarMenuSubItem>
										))}
									</SidebarMenuSub>
								</CollapsibleContent>
							</SidebarMenuItem>
						</Collapsible>
					);
				})}
			</SidebarMenu>
		</SidebarGroup>
	);
}
