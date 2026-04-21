import { Link } from "@tanstack/react-router";
import {
	ChevronsUpDown,
	Key,
	LogOut,
	Monitor,
	Moon,
	Settings,
	ShieldCheck,
	Sun,
	User,
} from "lucide-react";
import { Image } from "@/components/image-handler";
import { useTheme } from "@/components/provider/theme-provider";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuGroup,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuPortal,
	DropdownMenuSeparator,
	DropdownMenuSub,
	DropdownMenuSubContent,
	DropdownMenuSubTrigger,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
	SidebarGroup,
	SidebarGroupLabel,
	SidebarMenu,
	SidebarMenuButton,
	SidebarMenuItem,
	useSidebar,
} from "@/components/ui/sidebar";
import { useLogout } from "@/hooks/use-logout";
import { getInitials } from "@/lib/utils";

interface UserProps {
	user: {
		id: string;
		name: string;
		email: string;
		image_url?: string | null;
	};
	mode?: "dropdown" | "inline";
}

interface UserInfoProps {
	user: UserProps["user"];
	className?: string;
}

const accountItems = [
	{
		title: "Profile",
		url: "/settings/profile",
		icon: User,
	},
	{
		title: "API Keys",
		url: "/settings/api-keys",
		icon: Key,
	},
	{
		title: "Browser Sessions",
		url: "/settings/user-sessions",
		icon: ShieldCheck,
	},
	{
		title: "Preferences",
		url: "/settings/preferences",
		icon: Settings,
	},
];

function UserAvatar({ user }: UserProps) {
	const initials = getInitials(user.name);

	return (
		<Avatar className="h-8 w-8 rounded-md after:rounded-md">
			{user.image_url ? (
				<Image
					src={user.image_url}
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

export function UserInfo({ user, className }: UserInfoProps) {
	return (
		<div
			className={
				className ??
				"flex items-center gap-2 rounded-lg bg-sidebar-accent/40 px-2 py-2"
			}
		>
			<UserAvatar user={user} />
			<div className="grid min-w-0 flex-1 text-left text-sm leading-tight">
				<span className="truncate font-medium">{user.name}</span>
				<span className="truncate text-muted-foreground text-xs">
					{user.email}
				</span>
			</div>
		</div>
	);
}

export function NavUser({ user, mode = "dropdown" }: UserProps) {
	const { logout, isPending } = useLogout();
	const { isMobile, setOpenMobile } = useSidebar();
	const { setTheme } = useTheme();

	const closeMobileSheet = () => {
		if (isMobile) {
			setOpenMobile(false);
		}
	};

	if (mode === "inline") {
		return (
			<SidebarGroup>
				<SidebarGroupLabel>Account</SidebarGroupLabel>
				<SidebarMenu className="gap-1">
					{accountItems.map((item) => (
						<SidebarMenuItem key={item.title}>
							<SidebarMenuButton
								render={<Link to={item.url} onClick={closeMobileSheet} />}
							>
								<item.icon />
								{item.title}
							</SidebarMenuButton>
						</SidebarMenuItem>
					))}
					<SidebarMenuItem>
						<SidebarMenuButton
							onClick={() => {
								closeMobileSheet();
								logout();
							}}
							disabled={isPending}
						>
							<LogOut />
							{isPending ? "Logging out..." : "Log out"}
						</SidebarMenuButton>
					</SidebarMenuItem>
				</SidebarMenu>
			</SidebarGroup>
		);
	}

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
								<UserInfo
									user={user}
									className="flex items-center gap-2 px-1 py-1.5"
								/>
							</DropdownMenuLabel>
						</DropdownMenuGroup>
						<DropdownMenuSeparator />
						<DropdownMenuGroup>
							{accountItems.map((item) => (
								<DropdownMenuItem
									key={item.title}
									render={<Link to={item.url} />}
								>
									<item.icon />
									{item.title}
								</DropdownMenuItem>
							))}
						</DropdownMenuGroup>
						<DropdownMenuSeparator />
						<DropdownMenuGroup>
							<DropdownMenuSub>
								<DropdownMenuSubTrigger>
									<Sun className="h-4 w-4 dark:hidden" />
									<Moon className="hidden h-4 w-4 dark:block" />
									<span>Theme</span>
								</DropdownMenuSubTrigger>
								<DropdownMenuPortal>
									<DropdownMenuSubContent>
										<DropdownMenuItem onClick={() => setTheme("light")}>
											<Sun className="mr-2 h-4 w-4" />
											<span>Light</span>
										</DropdownMenuItem>
										<DropdownMenuItem onClick={() => setTheme("dark")}>
											<Moon className="mr-2 h-4 w-4" />
											<span>Dark</span>
										</DropdownMenuItem>
										<DropdownMenuItem onClick={() => setTheme("system")}>
											<Monitor className="mr-2 h-4 w-4" />
											<span>System</span>
										</DropdownMenuItem>
									</DropdownMenuSubContent>
								</DropdownMenuPortal>
							</DropdownMenuSub>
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
