import type { ColumnDef } from "@tanstack/react-table";
import { Key, MoreHorizontal, Trash2 } from "lucide-react";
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
import { formatUtcToMyt } from "@/lib/datetime";
import type { ApiKey } from "@/server/api/api-keys/schema";
import type { ApiKeyPermissions } from "../api-key-actions-context";
import type { ApiKeyActionHandlers } from "./action-menu";

export const getApiKeyColumns = (
	_permissions: ApiKeyPermissions,
	actions: ApiKeyActionHandlers,
): ColumnDef<ApiKey>[] => [
	{
		accessorKey: "name",
		header: "Name",
		cell: ({ row }) => (
			<div className="flex items-center gap-2">
				<Key className="h-4 w-4 text-muted-foreground" />
				<span className="font-medium">{row.original.name}</span>
			</div>
		),
	},
	{
		accessorKey: "key_prefix",
		header: "Prefix",
		cell: ({ row }) => (
			<code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs">
				{row.original.key_prefix}...
			</code>
		),
	},
	{
		accessorKey: "expired_at",
		header: "Expires At",
		cell: ({ row }) => {
			const date = row.original.expired_at;
			if (!date) {
				return <span className="text-muted-foreground italic">Never</span>;
			}
			return formatUtcToMyt(date, "MMM dd, yyyy");
		},
	},
	{
		accessorKey: "created_at",
		header: "Created At",
		cell: ({ row }) => formatUtcToMyt(row.original.created_at, "MMM dd, yyyy"),
	},
	{
		id: "actions",
		cell: ({ row }) => {
			const apiKey = row.original;

			return (
				<DropdownMenu>
					<DropdownMenuTrigger
						render={
							<Button variant="ghost" className="h-8 w-8 p-0">
								<span className="sr-only">Open menu</span>
								<MoreHorizontal className="h-4 w-4" />
							</Button>
						}
					/>
					<DropdownMenuContent align="end">
						<DropdownMenuGroup>
							<DropdownMenuLabel>Actions</DropdownMenuLabel>
							<DropdownMenuItem onClick={() => actions.onReveal(apiKey)}>
								<Key className="mr-2 h-4 w-4" />
								Reveal Key
							</DropdownMenuItem>
						</DropdownMenuGroup>
						<DropdownMenuSeparator />
						<DropdownMenuGroup>
							<DropdownMenuItem
								onClick={() => actions.onDelete(apiKey)}
								className="text-destructive focus:text-destructive"
							>
								<Trash2 className="mr-2 h-4 w-4" />
								Revoke Key
							</DropdownMenuItem>
						</DropdownMenuGroup>
					</DropdownMenuContent>
				</DropdownMenu>
			);
		},
	},
];
