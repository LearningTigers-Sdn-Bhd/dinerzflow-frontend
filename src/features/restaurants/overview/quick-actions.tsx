import { Archive, RotateCcw, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { Restaurant } from "@/server/api/restaurants/schema";
import { useRestaurantsMutations } from "../entry/hooks/use-mutations";

export function QuickActions({ restaurant }: { restaurant: Restaurant }) {
	const { openArchiveConfirm, openRestoreConfirm, openForceDeleteConfirm } =
		useRestaurantsMutations();
	const isArchived = restaurant.deleted_at !== null;

	return (
		<Card>
			<CardHeader>
				<CardTitle className="text-sm font-medium">Quick Actions</CardTitle>
			</CardHeader>
			<CardContent className="flex flex-col gap-2">
				{isArchived ? (
					<>
						<Button
							variant="outline"
							className="justify-start"
							onClick={() => openRestoreConfirm(restaurant)}
						>
							<RotateCcw className="mr-2 h-4 w-4" />
							Restore Restaurant
						</Button>
						<Button
							variant="destructive"
							className="justify-start"
							onClick={() => openForceDeleteConfirm(restaurant)}
						>
							<Trash2 className="mr-2 h-4 w-4" />
							Delete Permanently
						</Button>
					</>
				) : (
					<Button
						variant="outline"
						className="justify-start text-destructive hover:bg-destructive/10 hover:text-destructive"
						onClick={() => openArchiveConfirm(restaurant)}
					>
						<Archive className="mr-2 h-4 w-4" />
						Archive Restaurant
					</Button>
				)}
			</CardContent>
		</Card>
	);
}
