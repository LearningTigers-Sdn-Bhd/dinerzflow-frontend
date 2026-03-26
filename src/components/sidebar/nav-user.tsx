import { Link } from "@tanstack/react-router";
import {
	ChevronsUpDown,
	Key,
	LogOut,
	Settings,
	ShieldCheck,
	User,
} from "lucide-react";
import { Image } from "@/components/image-handler";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuGroup,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
	SidebarMenu,
	SidebarMenuButton,
	SidebarMenuItem,
} from "@/components/ui/sidebar";
import { useLogout } from "@/hooks/use-logout";
import { getInitials } from "@/lib/utils";

interface UserProps {
	user: {
		id: string;
		name: string;
		email: string;
		image_token?: string;
	};
}

function UserAvatar({ user }: UserProps) {
	const initials = getInitials(user.name);

	return (
		<Avatar className="h-8 w-8 rounded-md after:rounded-md">
			{user.image_token ? (
				<Image
					src={user.image_token}
					width={32}
					height={32}
					alt={user.name}
					className="h-full w-full rounded-md object-cover"
				/>
			) : (
				<AvatarFallback className="rounded-md">
					{initials || "MK"}
				</AvatarFallback>
			)}
		</Avatar>
	);
}

export function NavUser({ user }: UserProps) {
	const { logout, isPending } = useLogout();

	return (
		<SidebarMenu>
			<SidebarMenuItem>
				<DropdownMenu>
					<SidebarMenuButton
						size="lg"
						render={<DropdownMenuTrigger />}
						className="data-[popup-open]:bg-sidebar-accent data-[popup-open]:text-sidebar-accent-foreground"
					>
						<UserAvatar user={user} />
						<div className="grid flex-1 text-left text-sm leading-tight group-data-[collapsible=icon]:hidden">
							<span className="truncate font-medium">{user.name}</span>
							<span className="truncate text-xs">{user.email}</span>
						</div>
						<ChevronsUpDown className="ml-auto size-4 group-data-[collapsible=icon]:hidden" />
					</SidebarMenuButton>
					<DropdownMenuContent
						className="w-(--radix-dropdown-menu-trigger-width) min-w-56 rounded-lg"
						side="top"
						align="end"
						sideOffset={4}
					>
						<DropdownMenuGroup>
							<DropdownMenuLabel className="p-0 font-normal">
								<div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
									<UserAvatar user={user} />
									<div className="grid flex-1 text-left text-sm leading-tight">
										<span className="truncate font-medium">{user.name}</span>
										<span className="truncate text-xs">{user.email}</span>
									</div>
								</div>
							</DropdownMenuLabel>
						</DropdownMenuGroup>
						<DropdownMenuSeparator />
						<DropdownMenuGroup>
							<DropdownMenuItem render={<Link to="/settings/profile" />}>
								<User />
								Profile
							</DropdownMenuItem>
							<DropdownMenuItem render={<Link to="/settings/api-keys" />}>
								<Key />
								API Keys
							</DropdownMenuItem>
							<DropdownMenuItem render={<Link to="/settings/user-sessions" />}>
								<ShieldCheck />
								Browser Sessions
							</DropdownMenuItem>
							<DropdownMenuItem render={<Link to="/settings/preferences" />}>
								<Settings />
								Preferences
							</DropdownMenuItem>
						</DropdownMenuGroup>
						<DropdownMenuSeparator />
						<DropdownMenuGroup>
							<DropdownMenuItem onClick={logout} disabled={isPending}>
								<LogOut />
								{isPending ? "Logging out..." : "Log out"}
							</DropdownMenuItem>
						</DropdownMenuGroup>
					</DropdownMenuContent>
				</DropdownMenu>
			</SidebarMenuItem>
		</SidebarMenu>
	);
}
