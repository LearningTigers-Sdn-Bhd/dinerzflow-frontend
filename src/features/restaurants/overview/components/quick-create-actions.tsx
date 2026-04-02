import { Building2, Plus, Ticket, Users } from "lucide-react";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import type { Restaurant } from "@/server/api/restaurants/schema";
import { useOverviewContext } from "../overview-context";
import { QuickButton } from "./quick-button";

interface QuickCreateActionsProps {
	restaurant: Restaurant;
}

export function QuickCreateActions({ restaurant }: QuickCreateActionsProps) {
	const {
		openCreateVoucherModal,
		openCreateCustomerModal,
		openCreateMemberModal,
	} = useOverviewContext();

	return (
		<Card className="flex flex-col border-rose-100/50 shadow-sm">
			<CardHeader className="pb-3">
				<CardTitle className="text-sm font-medium flex items-center gap-2">
					<Plus className="h-4 w-4 text-rose-500" />
					Quick Create
				</CardTitle>
				<CardDescription className="text-xs">
					Directly create new records
				</CardDescription>
			</CardHeader>
			<CardContent className="grid gap-2">
				<QuickButton
					icon={Ticket}
					title="New Voucher"
					description="Issue a new promotion"
					onClick={() => openCreateVoucherModal(restaurant)}
				/>
				<QuickButton
					icon={Users}
					title="New Customer"
					description="Register a guest manually"
					onClick={() => openCreateCustomerModal(restaurant)}
				/>
				<QuickButton
					icon={Building2}
					title="Create Member"
					description="Invite a team member"
					onClick={() => openCreateMemberModal(restaurant)}
				/>
			</CardContent>
		</Card>
	);
}
