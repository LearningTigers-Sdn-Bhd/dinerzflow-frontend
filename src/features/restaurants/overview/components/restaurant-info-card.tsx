import { Info } from "lucide-react";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import type { Restaurant } from "@/server/api/restaurants/schema";
import { useOverviewContext } from "../overview-context";
import { QuickButton } from "./quick-button";

interface RestaurantInfoCardProps {
	restaurant: Restaurant;
}

export function RestaurantInfoCard({ restaurant }: RestaurantInfoCardProps) {
	const { openDetailsModal } = useOverviewContext();

	return (
		<Card className="lg:col-span-1 flex flex-col border-rose-100/50 shadow-sm">
			<CardHeader className="pb-3">
				<CardTitle className="text-sm font-medium flex items-center gap-2">
					<Info className="h-4 w-4 text-rose-500" />
					Restaurant Information
				</CardTitle>
				<CardDescription className="text-xs">
					General location and business details
				</CardDescription>
			</CardHeader>
			<CardContent className="flex-1 flex flex-col justify-between space-y-6">
				<div className="space-y-1">
					<Label className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">
						Description
					</Label>
					<p className="text-sm text-muted-foreground leading-relaxed line-clamp-4">
						{restaurant.description || "No description provided."}
					</p>
				</div>

				<QuickButton
					icon={Info}
					title="More Details"
					description="Technical metadata and IDs"
					onClick={() => openDetailsModal(restaurant)}
					variant="secondary"
				/>
			</CardContent>
		</Card>
	);
}
