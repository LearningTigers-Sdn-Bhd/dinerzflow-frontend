import { ArrowUpRight, History } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "@/components/ui/table";
import { useDashboardContext } from "@/features/dashboard/dashboard-context";
import type { RecentRestaurant } from "@/server/api/dashboard";

const numberFormatter = new Intl.NumberFormat();

function titleCase(value: string) {
	return value
		.split("_")
		.map((segment) => segment.charAt(0).toUpperCase() + segment.slice(1))
		.join(" ");
}

export function RecentRestaurantsTable({
	restaurants,
}: {
	restaurants: RecentRestaurant[];
}) {
	const { openRestaurant } = useDashboardContext();

	return (
		<Card className="flex flex-col border-border shadow-sm">
			<CardHeader className="pb-3">
				<CardTitle className="flex items-center gap-2 font-medium text-sm">
					<History className="h-4 w-4 text-primary" />
					Recent Restaurants
				</CardTitle>
				<CardDescription className="text-xs">
					Your latest five restaurants with quick operational stats.
				</CardDescription>
			</CardHeader>
			<CardContent>
				<div className="overflow-hidden rounded-xl border border-border">
					<Table>
						<TableHeader className="bg-muted/40">
							<TableRow className="border-border hover:bg-transparent">
								<TableHead className="font-bold text-muted-foreground">
									Name
								</TableHead>
								<TableHead className="font-bold text-muted-foreground">
									Role
								</TableHead>
								<TableHead className="text-right font-bold text-muted-foreground">
									Customers
								</TableHead>
								<TableHead className="text-right font-bold text-muted-foreground">
									Vouchers
								</TableHead>
								<TableHead className="text-right font-bold text-muted-foreground">
									Today Reservations
								</TableHead>
							</TableRow>
						</TableHeader>
						<TableBody>
							{restaurants.length === 0 ? (
								<TableRow>
									<TableCell
										colSpan={5}
										className="h-24 text-center font-medium text-muted-foreground"
									>
										No assigned restaurants yet.
									</TableCell>
								</TableRow>
							) : (
								restaurants.map((restaurant) => (
									<TableRow
										key={restaurant.public_id}
										className="group cursor-pointer border-border transition-colors hover:bg-muted/40"
										onClick={() => openRestaurant(restaurant.public_id)}
									>
										<TableCell className="px-4 py-3">
											<div className="flex items-center gap-2 font-bold text-foreground group-hover:underline decoration-foreground/50 underline-offset-4">
												<ArrowUpRight className="size-3.5 text-foreground shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
												{restaurant.name}
											</div>
										</TableCell>
										<TableCell className="font-medium text-muted-foreground">
											{titleCase(restaurant.role)}
										</TableCell>
										<TableCell className="text-right font-bold text-foreground">
											{numberFormatter.format(restaurant.total_customers)}
										</TableCell>
										<TableCell className="text-right font-bold text-foreground">
											{numberFormatter.format(restaurant.total_vouchers)}
										</TableCell>
										<TableCell className="text-right font-bold text-foreground">
											{numberFormatter.format(restaurant.today_reservations)}
										</TableCell>
									</TableRow>
								))
							)}
						</TableBody>
					</Table>
				</div>
			</CardContent>
		</Card>
	);
}
