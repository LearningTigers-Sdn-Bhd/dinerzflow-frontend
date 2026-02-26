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
import type { Voucher } from "@/server/api/vouchers/schema";
import { useVouchersMutations } from "../hooks/use-vouchers-mutations";

export function VoucherActionMenu({
	restaurantId,
	voucher,
	permissions,
}: {
	restaurantId: string;
	voucher: Voucher;
	permissions: {
		canEditVouchers: boolean;
		canArchiveVouchers: boolean;
		canForceDeleteVouchers: boolean;
	};
}) {
	const {
		openEditModal,
		openArchiveConfirm,
		openRestoreConfirm,
		openForceDeleteConfirm,
	} = useVouchersMutations(restaurantId);
	const isArchived = voucher.deleted_at !== null;

	if (
		!permissions.canEditVouchers &&
		!permissions.canArchiveVouchers &&
		!permissions.canForceDeleteVouchers
	) {
		return null;
	}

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
					{permissions.canEditVouchers && (
						<DropdownMenuItem onClick={() => openEditModal(voucher)}>
							<Edit className="mr-2 h-4 w-4" />
							Edit
						</DropdownMenuItem>
					)}
				</DropdownMenuGroup>
				<DropdownMenuSeparator />
				{isArchived ? (
					<DropdownMenuGroup>
						{permissions.canArchiveVouchers && (
							<DropdownMenuItem onClick={() => openRestoreConfirm(voucher)}>
								<RotateCcw className="mr-2 h-4 w-4" />
								Restore
							</DropdownMenuItem>
						)}
						{permissions.canForceDeleteVouchers && (
							<DropdownMenuItem
								onClick={() => openForceDeleteConfirm(voucher)}
								className="text-destructive"
							>
								<Trash2 className="mr-2 h-4 w-4" />
								Delete Permanently
							</DropdownMenuItem>
						)}
					</DropdownMenuGroup>
				) : (
					<DropdownMenuGroup>
						{permissions.canArchiveVouchers && (
							<DropdownMenuItem
								onClick={() => openArchiveConfirm(voucher)}
								className="text-destructive"
							>
								<Archive className="mr-2 h-4 w-4" />
								Archive
							</DropdownMenuItem>
						)}
					</DropdownMenuGroup>
				)}
			</DropdownMenuContent>
		</DropdownMenu>
	);
}
