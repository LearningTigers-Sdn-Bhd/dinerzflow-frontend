import { ContactRound, FileSpreadsheet, Plus, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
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
				<Button onClick={openImportModal} variant="outline">
					<Upload className="mr-2 h-4 w-4" />
					Import Spreadsheets
				</Button>
				<Button onClick={openExportModal} variant="outline">
					<FileSpreadsheet className="mr-2 h-4 w-4" />
					Export Spreadsheets
				</Button>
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
