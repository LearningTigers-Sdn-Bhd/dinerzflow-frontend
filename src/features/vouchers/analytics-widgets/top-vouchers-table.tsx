import { Badge } from "@/components/ui/badge";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import type { TopVoucher } from "@/server/api/analytics/schema";

interface TopVouchersTableProps {
	vouchers: TopVoucher[];
}

export function TopVouchersTable({ vouchers }: TopVouchersTableProps) {
	return (
		<Card className="h-full">
			<CardHeader>
				<CardTitle>Top Vouchers</CardTitle>
				<CardDescription>
					Best performing vouchers by distribution
				</CardDescription>
			</CardHeader>
			<CardContent>
				{vouchers.length === 0 ? (
					<div className="flex items-center justify-center rounded-md border border-dashed py-8 text-muted-foreground text-sm">
						No voucher data available.
					</div>
				) : (
					<div className="space-y-3">
						{vouchers.map((voucher) => (
							<div
								key={voucher.code}
								className="flex items-center justify-between gap-3 border-b pb-3 last:border-0 last:pb-0"
							>
								<div className="min-w-0 flex-1">
									<p className="truncate font-medium text-sm">{voucher.name}</p>
									<div className="mt-1 flex items-center gap-2">
										<Badge variant="secondary" className="shrink-0 text-[10px]">
											{voucher.code}
										</Badge>
										<span className="text-muted-foreground text-xs">
											{voucher.distributions} distributed
										</span>
									</div>
								</div>
								<div className="shrink-0 text-right">
									<p
										className={
											voucher.rate > 0
												? "font-semibold text-primary text-sm"
												: "font-semibold text-muted-foreground text-sm"
										}
									>
										{voucher.rate.toFixed(1)}%
									</p>
									<p className="text-[10px] text-muted-foreground">rate</p>
								</div>
							</div>
						))}
					</div>
				)}
			</CardContent>
		</Card>
	);
}
