import { Building2, Calendar, ExternalLink, Webhook } from "lucide-react";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { useRestaurantPermissionContext } from "@/hooks/use-permissions";
import type { Restaurant } from "@/server/api/restaurants/schema";
import { useOverviewContext } from "../overview-context";
import { QuickButton } from "./quick-button";

interface NavigationActionsProps {
	restaurant: Restaurant;
}

export function NavigationActions({ restaurant }: NavigationActionsProps) {
	const {
		permissions: { canViewWebhookIntegrations },
	} = useOverviewContext();

	const { has } = useRestaurantPermissionContext(restaurant.id);

	return (
		<Card className="flex flex-col border-rose-100/50 shadow-sm">
			<CardHeader className="pb-3">
				<CardTitle className="flex items-center gap-2 font-medium text-sm">
					<ExternalLink className="h-4 w-4 text-rose-500" />
					Navigation
				</CardTitle>
				<CardDescription className="text-xs">
					Quick access to sub-features
				</CardDescription>
			</CardHeader>
			<CardContent className="grid gap-2">
				{has("feature:table_reservation") && (
					<>
						<QuickButton
							to="/restaurants/$publicId/reservations"
							params={{ publicId: restaurant.id }}
							icon={Calendar}
							title="Manage Reservations"
							description="View and handle guest bookings"
							variant="default"
						/>
						<QuickButton
							to="/restaurants/$publicId/table-planning"
							params={{ publicId: restaurant.id }}
							icon={Building2}
							title="Plan Table Layout"
							description="Configure floorplan and sections"
							variant="default"
						/>
					</>
				)}
				{canViewWebhookIntegrations && (
					<QuickButton
						to="/restaurants/$publicId/webhook-integrations"
						params={{ publicId: restaurant.id }}
						icon={Webhook}
						title="Webhook Integrations"
						description="External integration settings"
						variant="default"
					/>
				)}
			</CardContent>
		</Card>
	);
}
