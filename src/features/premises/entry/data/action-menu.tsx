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
import type { Premise } from "@/server/api/premises/schema";
import { usePremisesMutations } from "../hooks/use-mutations";

export function PremiseActionMenu({ premise }: { premise: Premise }) {
	const {
		openEditModal,
		openArchiveConfirm,
		openRestoreConfirm,
		openForceDeleteConfirm,
	} = usePremisesMutations();
	const isArchived = premise.deleted_at !== null;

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
					<DropdownMenuItem onClick={() => openEditModal(premise)}>
						<Edit className="mr-2 h-4 w-4" />
						Edit
					</DropdownMenuItem>
				</DropdownMenuGroup>
				<DropdownMenuSeparator />
				{isArchived ? (
					<DropdownMenuGroup>
						<DropdownMenuItem onClick={() => openRestoreConfirm(premise)}>
							<RotateCcw className="mr-2 h-4 w-4" />
							Restore
						</DropdownMenuItem>
						<DropdownMenuItem
							onClick={() => openForceDeleteConfirm(premise)}
							className="text-destructive"
						>
							<Trash2 className="mr-2 h-4 w-4" />
							Delete Permanently
						</DropdownMenuItem>
					</DropdownMenuGroup>
				) : (
					<DropdownMenuGroup>
						<DropdownMenuItem
							onClick={() => openArchiveConfirm(premise)}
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
