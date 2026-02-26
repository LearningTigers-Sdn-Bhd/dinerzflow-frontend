import { Edit, MoreHorizontal, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuGroup,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { RestaurantMember } from "@/server/api/restaurant-team/schema";

export type RestaurantMemberActionHandlers = {
	onEdit: (member: RestaurantMember) => void;
	onRemove: (member: RestaurantMember) => void;
};

export function RestaurantMemberActionMenu({
	member,
	canManage,
	actions,
}: {
	member: RestaurantMember;
	canManage: boolean;
	actions: RestaurantMemberActionHandlers;
}) {
	if (!canManage) return null;

	return (
		<DropdownMenu>
			<DropdownMenuTrigger
				render={
					<Button variant="ghost" className="h-8 w-8 p-0">
						<MoreHorizontal className="h-4 w-4" />
						<span className="sr-only">Open menu</span>
					</Button>
				}
			/>
			<DropdownMenuContent align="end" className="w-48">
				<DropdownMenuGroup>
					<DropdownMenuLabel>Actions</DropdownMenuLabel>
					<DropdownMenuItem onClick={() => actions.onEdit(member)}>
						<Edit className="mr-2 h-4 w-4" />
						Edit Role
					</DropdownMenuItem>
				</DropdownMenuGroup>
				<DropdownMenuSeparator />
				<DropdownMenuItem
					onClick={() => actions.onRemove(member)}
					className="text-destructive"
				>
					<Trash2 className="mr-2 h-4 w-4" />
					Remove Member
				</DropdownMenuItem>
			</DropdownMenuContent>
		</DropdownMenu>
	);
}
