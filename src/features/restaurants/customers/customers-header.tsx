import {
	ChevronDown,
	ContactRound,
	FileSpreadsheet,
	Plus,
	Upload,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Heading } from "@/components/ui/heading";
import { useCustomersActions } from "./customers-actions-context";

export function CustomersHeader() {
	const {
		openCreateModal,
		openExportModal,
		openImportModal,
		permissions: { canCreateCustomers },
	} = useCustomersActions();

	return (
		<Heading
			title="Customers"
			description="Manage customer profiles for this restaurant."
			icon={ContactRound}
		>
			<div className="flex items-center gap-2">
				<DropdownMenu>
					<DropdownMenuTrigger
						render={
							<Button variant="outline">
								<FileSpreadsheet className="mr-2 h-4 w-4" />
								Spreadsheets
								<ChevronDown className="ml-2 h-4 w-4 opacity-50" />
							</Button>
						}
					/>
					<DropdownMenuContent align="end" className="w-52">
						<DropdownMenuItem onClick={openImportModal}>
							<Upload className="mr-2 h-4 w-4" />
							Import Spreadsheets
						</DropdownMenuItem>
						<DropdownMenuItem onClick={openExportModal}>
							<FileSpreadsheet className="mr-2 h-4 w-4" />
							Export Spreadsheets
						</DropdownMenuItem>
					</DropdownMenuContent>
				</DropdownMenu>

				{canCreateCustomers && (
					<Button onClick={openCreateModal} variant="headerPrimary">
						<Plus className="mr-2 h-4 w-4" />
						New Customer
					</Button>
				)}
			</div>
		</Heading>
	);
}
