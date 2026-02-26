import { useMemo } from "react";
import { useAuth } from "@/components/provider/auth-provider";
import {
	Sidebar,
	SidebarContent,
	SidebarFooter,
	SidebarHeader,
	SidebarRail,
} from "@/components/ui/sidebar";
import { Header } from "./header";
import { NavMain } from "./nav-main";
import { NavUser } from "./nav-user";
import { type AppRole, navMainItems } from "./sidebar-data";

function mapRole(role: string): AppRole | null {
	if (
		role === "member" ||
		role === "super_admin" ||
		role === "admin" ||
		role === "organizer"
	) {
		return role;
	}

	return null;
}

export function AppSidebar(props: React.ComponentProps<typeof Sidebar>) {
	const { session } = useAuth();
	const userRole = useMemo(() => mapRole(session?.role ?? ""), [session?.role]);

	const filteredNavMainItems = useMemo(() => {
		return navMainItems.filter((item) => {
			if (!item.roles) {
				return true;
			}

			if (!userRole) {
				return false;
			}

			return item.roles.includes(userRole);
		});
	}, [userRole]);

	if (!session) {
		return null;
	}

	const displayName = session.name || session.email;

	return (
		<Sidebar {...props}>
			<SidebarHeader>
				<Header />
			</SidebarHeader>
			<SidebarContent>
				<NavMain items={filteredNavMainItems} />
			</SidebarContent>
			<SidebarFooter>
				<NavUser
					user={{
						id: session.id,
						name: displayName,
						email: session.email,
						image_token: session.image_token,
					}}
				/>
			</SidebarFooter>
			<SidebarRail />
		</Sidebar>
	);
}
