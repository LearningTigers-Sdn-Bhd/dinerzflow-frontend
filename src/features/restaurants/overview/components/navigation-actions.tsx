import { Building2, Calendar, ExternalLink, Webhook } from "lucide-react";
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

interface NavigationActionsProps {
	restaurant: Restaurant;
}

export function NavigationActions({ restaurant }: NavigationActionsProps) {
	const {
		permissions: { canViewWebhooks },
	} = useOverviewContext();

	return (
		<Card className="flex flex-col border-rose-100/50 shadow-sm">
			<CardHeader className="pb-3">
				<CardTitle className="text-sm font-medium flex items-center gap-2">
					<ExternalLink className="h-4 w-4 text-rose-500" />
					Navigation
				</CardTitle>
				<CardDescription className="text-xs">
					Quick access to sub-features
				</CardDescription>
			</CardHeader>
			<CardContent className="grid gap-2">
				<QuickButton
					to="/restaurants/$publicId/reservations"
					params={{ publicId: restaurant.public_id }}
					icon={Calendar}
					title="Manage Reservations"
					description="View and handle guest bookings"
					variant="default"
				/>
				<QuickButton
					to="/restaurants/$publicId/table-planning"
					params={{ publicId: restaurant.public_id }}
					icon={Building2}
					title="Plan Table Layout"
					description="Configure floorplan and sections"
					variant="default"
				/>
				{canViewWebhooks && (
					<QuickButton
						to="/restaurants/$publicId/webhooks"
						params={{ publicId: restaurant.public_id }}
						icon={Webhook}
						title="Webhooks"
						description="External integration settings"
						variant="default"
					/>
				)}
			</CardContent>
		</Card>
	);
}
