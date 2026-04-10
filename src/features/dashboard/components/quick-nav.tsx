import { KeyRound, Plus, UserRound } from "lucide-react";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { useDashboardContext } from "@/features/dashboard/dashboard-context";
import { QuickButton } from "./quick-button";

export function QuickNav() {
	const { openApiKeys, openProfile, permissions } = useDashboardContext();

	return (
		<Card className="flex h-full flex-col border-border shadow-sm">
			<CardHeader className="pb-3">
				<CardTitle className="flex items-center gap-2 font-medium text-sm">
					<Plus className="h-4 w-4 text-primary" />
					Quick Navigation
				</CardTitle>
				<CardDescription className="text-xs">
					Jump to frequently used account tools.
				</CardDescription>
			</CardHeader>
			<CardContent className="flex flex-col gap-2">
				<QuickButton
					icon={UserRound}
					title="Profile"
					description="Manage account settings"
					onClick={openProfile}
				/>
				{permissions.canViewApiKeys && (
					<QuickButton
						icon={KeyRound}
						title="API Keys"
						description="Manage access tokens"
						onClick={openApiKeys}
					/>
				)}
			</CardContent>
		</Card>
	);
}
