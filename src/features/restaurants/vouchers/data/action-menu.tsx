import {
	Archive,
	Edit,
	Eye,
	Globe,
	Lock,
	MoreHorizontal,
	RotateCcw,
	Send,
	Trash2,
} from "lucide-react";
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
	onPreview: (voucher: Voucher) => void;
	onDistributeToAll: (voucher: Voucher) => void;
	onTogglePublic: (voucher: Voucher) => void;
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
					<DropdownMenuItem onClick={() => actions.onPreview(voucher)}>
						<Eye className="mr-2 h-4 w-4" />
						Preview Ticket
					</DropdownMenuItem>
					{!isArchived &&
						voucher.active_status &&
						permissions.canEditVouchers && (
							<DropdownMenuItem
								onClick={() => actions.onDistributeToAll(voucher)}
							>
								<Send className="mr-2 h-4 w-4" />
								Send Voucher
							</DropdownMenuItem>
						)}
					{permissions.canEditVouchers && (
						<DropdownMenuItem onClick={() => actions.onTogglePublic(voucher)}>
							{voucher.is_public ? (
								<>
									<Lock className="mr-2 h-4 w-4" />
									Hide from Public
								</>
							) : (
								<>
									<Globe className="mr-2 h-4 w-4" />
									Show to Public
								</>
							)}
						</DropdownMenuItem>
					)}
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
