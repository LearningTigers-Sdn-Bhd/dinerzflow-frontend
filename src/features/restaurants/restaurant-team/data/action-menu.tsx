import { useSuspenseQuery } from "@tanstack/react-query";
import { getRouteApi } from "@tanstack/react-router";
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
import { useRestaurantPermissions } from "@/features/restaurants/hooks/use-restaurant-permissions";
import type { RestaurantMember } from "@/server/api/restaurant-team/schema";
import { restaurantQueryOptions } from "@/server/api/restaurants/queries";
import { useRestaurantTeamMutations } from "../hooks/use-mutations";

const routeApi = getRouteApi("/_authenticated/restaurants/$publicId/team");

export function RestaurantMemberActionMenu({
	member,
}: {
	member: RestaurantMember;
}) {
	const { publicId } = routeApi.useParams();
	const { openEditModal, openRemoveConfirm } =
		useRestaurantTeamMutations(publicId);
	const { data: restaurantData } = useSuspenseQuery(
		restaurantQueryOptions(publicId),
	);
	const { canManageMember } = useRestaurantPermissions(restaurantData.data);

	if (!canManageMember(member)) return null;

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
					<DropdownMenuItem onClick={() => openEditModal(member)}>
						<Edit className="mr-2 h-4 w-4" />
						Edit Role
					</DropdownMenuItem>
				</DropdownMenuGroup>
				<DropdownMenuSeparator />
				<DropdownMenuItem
					onClick={() => openRemoveConfirm(member)}
					className="text-destructive"
				>
					<Trash2 className="mr-2 h-4 w-4" />
					Remove Member
				</DropdownMenuItem>
			</DropdownMenuContent>
		</DropdownMenu>
	);
}
