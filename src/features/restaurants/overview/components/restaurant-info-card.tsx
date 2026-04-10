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
		<Card className="flex flex-col border-rose-100/50 shadow-sm lg:col-span-1">
			<CardHeader className="pb-3">
				<CardTitle className="flex items-center gap-2 font-medium text-sm">
					<Info className="h-4 w-4 text-rose-500" />
					Restaurant Information
				</CardTitle>
				<CardDescription className="text-xs">
					General location and business details
				</CardDescription>
			</CardHeader>
			<CardContent className="flex flex-1 flex-col justify-between space-y-6">
				<div className="space-y-1">
					<Label className="font-semibold text-muted-foreground text-xs uppercase tracking-wider">
						Description
					</Label>
					<p className="line-clamp-4 text-muted-foreground text-sm leading-relaxed">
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
