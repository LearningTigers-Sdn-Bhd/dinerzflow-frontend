import { useQueryClient } from "@tanstack/react-query";
import { Ticket, Users } from "lucide-react";
import { useCallback, useState } from "react";
import { toast } from "sonner";
import type { ModalContentProps } from "@/components/modal/modal-provider";
import { Button } from "@/components/ui/button";
import type { Customer } from "@/server/api/customers/schema";
import { distributeVoucherToCustomersFn } from "@/server/api/vouchers";
import type { Voucher } from "@/server/api/vouchers/schema";
import { CustomersPickerTable } from "./customers-picker-table";
import { VoucherPickerTable } from "./voucher-picker-table";

interface DistributeVoucherFormPayload {
	restaurantId: string;
}

export function DistributeVoucherForm({
	payload,
	close,
}: ModalContentProps<DistributeVoucherFormPayload>) {
	const { restaurantId } = payload;
	const queryClient = useQueryClient();

	const [selectedVouchers, setSelectedVouchers] = useState<
		Map<string, Voucher>
	>(new Map());
	const [selectedCustomers, setSelectedCustomers] = useState<
		Map<string, Customer>
	>(new Map());
	const [isSubmitting, setIsSubmitting] = useState(false);

	const handleVoucherSelectionChange = useCallback(
		(updated: Map<string, Voucher>) => setSelectedVouchers(updated),
		[],
	);

	const handleCustomerSelectionChange = useCallback(
		(updated: Map<string, Customer>) => setSelectedCustomers(updated),
		[],
	);

	const handleDistribute = async () => {
		setIsSubmitting(true);
		try {
			const result = await distributeVoucherToCustomersFn({
				data: {
					restaurantId,
					voucher_ids: [...selectedVouchers.keys()],
					customer_ids: [...selectedCustomers.keys()],
				},
			});

			if (result.success) {
				toast.success(result.message || "Vouchers distributed successfully");
				queryClient.invalidateQueries({
					queryKey: ["customers", "vouchers", restaurantId],
				});
				close();
			} else {
				toast.error(result.message || "Failed to distribute vouchers");
			}
		} catch {
			toast.error("An unexpected error occurred");
		} finally {
			setIsSubmitting(false);
		}
	};

	const voucherCount = selectedVouchers.size;
	const customerCount = selectedCustomers.size;
	const canSubmit = voucherCount > 0 && customerCount > 0 && !isSubmitting;

	return (
		<div className="flex flex-col h-full min-h-0">
			<div className="flex-1 overflow-y-auto p-1">
				<div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
					<section>
						<div className="flex items-center gap-2 mb-3">
							<Ticket className="h-4 w-4 text-muted-foreground" />
							<h3 className="text-sm font-semibold">Select Vouchers</h3>
							{voucherCount > 0 && (
								<span className="ml-auto text-xs text-muted-foreground">
									{voucherCount} selected
								</span>
							)}
						</div>
						<VoucherPickerTable
							restaurantId={restaurantId}
							selectedIds={selectedVouchers}
							onSelectionChange={handleVoucherSelectionChange}
						/>
					</section>

					<section>
						<div className="flex items-center gap-2 mb-3">
							<Users className="h-4 w-4 text-muted-foreground" />
							<h3 className="text-sm font-semibold">Select Customers</h3>
							{customerCount > 0 && (
								<span className="ml-auto text-xs text-muted-foreground">
									{customerCount} selected
								</span>
							)}
						</div>
						<CustomersPickerTable
							restaurantId={restaurantId}
							selectedIds={selectedCustomers}
							onSelectionChange={handleCustomerSelectionChange}
						/>
					</section>
				</div>
			</div>

			<div className="sticky bottom-0 border-t bg-background px-4 py-3 flex items-center justify-between gap-4 mt-4">
				<div className="flex items-center gap-4 text-sm text-muted-foreground min-w-0">
					<span>
						<span className="font-semibold text-foreground">
							{voucherCount}
						</span>{" "}
						voucher{voucherCount !== 1 ? "s" : ""}
					</span>
					<span className="text-border">·</span>
					<span>
						<span className="font-semibold text-foreground">
							{customerCount}
						</span>{" "}
						customer{customerCount !== 1 ? "s" : ""}
					</span>
					{(voucherCount > 0 || customerCount > 0) && (
						<>
							<span className="text-border">·</span>
							<div className="flex items-center gap-3">
								{voucherCount > 0 && (
									<button
										type="button"
										className="text-xs underline hover:text-foreground transition-colors"
										onClick={() => setSelectedVouchers(new Map())}
									>
										Clear vouchers
									</button>
								)}
								{customerCount > 0 && (
									<button
										type="button"
										className="text-xs underline hover:text-foreground transition-colors"
										onClick={() => setSelectedCustomers(new Map())}
									>
										Clear customers
									</button>
								)}
							</div>
						</>
					)}
				</div>

				<Button
					onClick={handleDistribute}
					disabled={!canSubmit}
					className="shrink-0"
				>
					{isSubmitting ? "Distributing…" : "Distribute"}
				</Button>
			</div>
		</div>
	);
}
