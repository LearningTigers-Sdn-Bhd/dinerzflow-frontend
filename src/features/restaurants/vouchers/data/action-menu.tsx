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

export type VoucherActionHandlers = {
	onEdit: (voucher: Voucher) => void;
	onArchive: (voucher: Voucher) => void;
	onRestore: (voucher: Voucher) => void;
	onForceDelete: (voucher: Voucher) => void;
};

export function VoucherActionMenu({
	voucher,
	permissions,
	actions,
}: {
	voucher: Voucher;
	permissions: {
		canEditVouchers: boolean;
		canArchiveVouchers: boolean;
		canForceDeleteVouchers: boolean;
	};
	actions: VoucherActionHandlers;
}) {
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
						<DropdownMenuItem onClick={() => actions.onEdit(voucher)}>
							<Edit className="mr-2 h-4 w-4" />
							Edit
						</DropdownMenuItem>
					)}
				</DropdownMenuGroup>
				<DropdownMenuSeparator />
				{isArchived ? (
					<DropdownMenuGroup>
						{permissions.canArchiveVouchers && (
							<DropdownMenuItem onClick={() => actions.onRestore(voucher)}>
								<RotateCcw className="mr-2 h-4 w-4" />
								Restore
							</DropdownMenuItem>
						)}
						{permissions.canForceDeleteVouchers && (
							<DropdownMenuItem
								onClick={() => actions.onForceDelete(voucher)}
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
								onClick={() => actions.onArchive(voucher)}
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
