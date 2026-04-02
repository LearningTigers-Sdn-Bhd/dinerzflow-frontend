import { Link } from "@tanstack/react-router";
import { AppIcon } from "@/components/app-icon";

import {
	SidebarMenu,
	SidebarMenuButton,
	SidebarMenuItem,
} from "@/components/ui/sidebar";

export function Header() {
	return (
		<SidebarMenu>
			<SidebarMenuItem>
				<SidebarMenuButton
					render={<Link to="/" />}
					size="lg"
					className="h-auto flex items-center justify-center py-0 hover:bg-transparent data-[state=open]:bg-transparent"
				>
					<AppIcon className="h-[88px] w-[88px]" />
				</SidebarMenuButton>
			</SidebarMenuItem>
		</SidebarMenu>
	);
}
