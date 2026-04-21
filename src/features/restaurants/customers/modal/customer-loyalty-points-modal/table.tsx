import { Gem } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "@/components/ui/table";
import { useCustomerLoyaltyPointsModal } from "./context";
import {
	formatEventLabel,
	getPointsClassName,
	getSignedPoints,
	getTransactionLabel,
} from "./lib";

export function CustomerLoyaltyPointsTable() {
	const { transactions } = useCustomerLoyaltyPointsModal();

	return (
		<Card>
			<CardHeader>
				<CardTitle className="font-medium text-base">
					Transaction History
				</CardTitle>
			</CardHeader>
			<CardContent>
				{transactions.length === 0 ? (
					<div className="flex h-40 flex-col items-center justify-center gap-2 text-center text-muted-foreground">
						<Gem className="h-8 w-8 opacity-50" />
						<p className="text-sm">
							No loyalty transactions found for this customer.
						</p>
					</div>
				) : (
					<div className="overflow-hidden rounded-xl border border-border">
						<Table>
							<TableHeader className="bg-muted/40">
								<TableRow className="hover:bg-transparent">
									<TableHead className="font-bold text-muted-foreground">
										Reference ID
									</TableHead>
									<TableHead className="font-bold text-muted-foreground">
										Date
									</TableHead>
									<TableHead className="font-bold text-muted-foreground">
										Type
									</TableHead>
									<TableHead className="font-bold text-muted-foreground">
										Points
									</TableHead>
									<TableHead className="font-bold text-muted-foreground">
										Note
									</TableHead>
								</TableRow>
							</TableHeader>
							<TableBody>
								{transactions.map((transaction) => {
									const eventLabel = formatEventLabel(
										transaction.metadata.event,
									);

									return (
										<TableRow key={transaction.id}>
											<TableCell className="py-3 font-mono text-muted-foreground text-xs uppercase">
												{transaction.reference_id}
											</TableCell>
											<TableCell className="py-3 text-muted-foreground">
												{new Date(transaction.created_at).toLocaleString()}
											</TableCell>
											<TableCell className="py-3 font-medium">
												{getTransactionLabel(transaction.transaction_type)}
											</TableCell>
											<TableCell
												className={`py-3 font-semibold ${getPointsClassName(transaction)}`}
											>
												{getSignedPoints(transaction)}
											</TableCell>
											<TableCell className="py-3">
												<div className="space-y-1">
													<div>{transaction.note || "-"}</div>
													{eventLabel ? (
														<div className="text-muted-foreground text-xs">
															{eventLabel}
														</div>
													) : null}
												</div>
											</TableCell>
										</TableRow>
									);
								})}
							</TableBody>
						</Table>
					</div>
				)}
			</CardContent>
		</Card>
	);
}
