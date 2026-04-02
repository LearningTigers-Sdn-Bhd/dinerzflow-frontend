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
		<Card className="flex flex-col shadow-sm border-rose-100/50">
			<CardHeader className="pb-3">
				<CardTitle className="text-sm font-medium flex items-center gap-2">
					<History className="h-4 w-4 text-rose-500" />
					Recent Restaurants
				</CardTitle>
				<CardDescription className="text-xs">
					Your latest five restaurants with quick operational stats.
				</CardDescription>
			</CardHeader>
			<CardContent>
				<div className="rounded-xl border border-slate-100 overflow-hidden">
					<Table>
						<TableHeader className="bg-slate-50/50">
							<TableRow className="hover:bg-transparent border-slate-100">
								<TableHead className="font-bold text-slate-700">Name</TableHead>
								<TableHead className="font-bold text-slate-700">Role</TableHead>
								<TableHead className="text-right font-bold text-slate-700">
									Customers
								</TableHead>
								<TableHead className="text-right font-bold text-slate-700">
									Vouchers
								</TableHead>
								<TableHead className="text-right font-bold text-slate-700">
									Today Reservations
								</TableHead>
								<TableHead className="text-right font-bold text-slate-700">
									Action
								</TableHead>
							</TableRow>
						</TableHeader>
						<TableBody>
							{restaurants.length === 0 ? (
								<TableRow>
									<TableCell
										colSpan={6}
										className="h-24 text-center text-slate-400 font-medium"
									>
										No assigned restaurants yet.
									</TableCell>
								</TableRow>
							) : (
								restaurants.map((restaurant) => (
									<TableRow
										key={restaurant.public_id}
										className="hover:bg-rose-50/40 transition-colors group border-slate-100"
									>
										<TableCell className="font-bold text-slate-900">
											{restaurant.name}
										</TableCell>
										<TableCell className="text-slate-600 font-medium">
											{titleCase(restaurant.role)}
										</TableCell>
										<TableCell className="text-right font-bold text-slate-700">
											{numberFormatter.format(restaurant.total_customers)}
										</TableCell>
										<TableCell className="text-right font-bold text-slate-700">
											{numberFormatter.format(restaurant.total_vouchers)}
										</TableCell>
										<TableCell className="text-right font-bold text-slate-700">
											{numberFormatter.format(restaurant.today_reservations)}
										</TableCell>
										<TableCell className="text-right">
											<Button
												variant="ghost"
												size="sm"
												className="h-8 gap-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-100/50 font-bold transition-all rounded-lg"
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
