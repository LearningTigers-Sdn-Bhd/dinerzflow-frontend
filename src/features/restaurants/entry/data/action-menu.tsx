import { Archive, Edit, MoreHorizontal, RotateCcw, Trash2 } from "lucide-react";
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
import type { Restaurant } from "@/server/api/restaurants/schema";

export type RestaurantActionHandlers = {
	onEdit: (restaurant: Restaurant) => void;
	onArchive: (restaurant: Restaurant) => void;
	onRestore: (restaurant: Restaurant) => void;
	onForceDelete: (restaurant: Restaurant) => void;
};

export function RestaurantActionMenu({
	restaurant,
	actions,
}: {
	restaurant: Restaurant;
	actions: RestaurantActionHandlers;
}) {
	const isArchived = restaurant.lifecycle_state === "archived";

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
			<DropdownMenuContent align="end" className="w-56">
				<DropdownMenuGroup>
					<DropdownMenuLabel>Actions</DropdownMenuLabel>
					<DropdownMenuItem onClick={() => actions.onEdit(restaurant)}>
						<Edit className="mr-2 h-4 w-4" />
						Edit
					</DropdownMenuItem>
				</DropdownMenuGroup>
				<DropdownMenuSeparator />
				{isArchived ? (
					<DropdownMenuGroup>
						<DropdownMenuItem onClick={() => actions.onRestore(restaurant)}>
							<RotateCcw className="mr-2 h-4 w-4" />
							Restore
						</DropdownMenuItem>
						<DropdownMenuItem
							onClick={() => actions.onForceDelete(restaurant)}
							className="text-destructive"
						>
							<Trash2 className="mr-2 h-4 w-4" />
							Delete Permanently
						</DropdownMenuItem>
					</DropdownMenuGroup>
				) : (
					<DropdownMenuGroup>
						<DropdownMenuItem
							onClick={() => actions.onArchive(restaurant)}
							className="text-destructive"
						>
							<Archive className="mr-2 h-4 w-4" />
							Archive
						</DropdownMenuItem>
					</DropdownMenuGroup>
				)}
			</DropdownMenuContent>
		</DropdownMenu>
	);
}
