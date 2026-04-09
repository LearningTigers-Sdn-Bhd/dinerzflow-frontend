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
		<Card className="border-border flex flex-col shadow-sm">
			<CardHeader className="pb-3">
				<CardTitle className="text-sm font-medium flex items-center gap-2">
					<History className="text-primary h-4 w-4" />
					Recent Restaurants
				</CardTitle>
				<CardDescription className="text-xs">
					Your latest five restaurants with quick operational stats.
				</CardDescription>
			</CardHeader>
			<CardContent>
				<div className="border-border overflow-hidden rounded-xl border">
					<Table>
						<TableHeader className="bg-muted/40">
							<TableRow className="border-border hover:bg-transparent">
								<TableHead className="text-muted-foreground font-bold">
									Name
								</TableHead>
								<TableHead className="text-muted-foreground font-bold">
									Role
								</TableHead>
								<TableHead className="text-muted-foreground text-right font-bold">
									Customers
								</TableHead>
								<TableHead className="text-muted-foreground text-right font-bold">
									Vouchers
								</TableHead>
								<TableHead className="text-muted-foreground text-right font-bold">
									Today Reservations
								</TableHead>
								<TableHead className="text-muted-foreground text-right font-bold">
									Action
								</TableHead>
							</TableRow>
						</TableHeader>
						<TableBody>
							{restaurants.length === 0 ? (
								<TableRow>
									<TableCell
										colSpan={6}
										className="text-muted-foreground h-24 text-center font-medium"
									>
										No assigned restaurants yet.
									</TableCell>
								</TableRow>
							) : (
								restaurants.map((restaurant) => (
									<TableRow
										key={restaurant.public_id}
										className="border-border group transition-colors hover:bg-muted/40"
									>
										<TableCell className="text-foreground font-bold">
											{restaurant.name}
										</TableCell>
										<TableCell className="text-muted-foreground font-medium">
											{titleCase(restaurant.role)}
										</TableCell>
										<TableCell className="text-foreground text-right font-bold">
											{numberFormatter.format(restaurant.total_customers)}
										</TableCell>
										<TableCell className="text-foreground text-right font-bold">
											{numberFormatter.format(restaurant.total_vouchers)}
										</TableCell>
										<TableCell className="text-foreground text-right font-bold">
											{numberFormatter.format(restaurant.today_reservations)}
										</TableCell>
										<TableCell className="text-right">
											<Button
												variant="ghost"
												size="sm"
												className="text-muted-foreground hover:text-primary hover:bg-primary/10 h-8 gap-1.5 rounded-lg font-bold transition-all"
												onClick={() => openRestaurant(restaurant.public_id)}
											>
												Open
												<ArrowUpRight className="size-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
											</Button>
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
