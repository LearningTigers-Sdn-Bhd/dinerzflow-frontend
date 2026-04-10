import { useQueryClient } from "@tanstack/react-query";
import {
	AlertCircle,
	CheckCircle2,
	Loader2,
	Ticket,
	Users,
	XCircle,
} from "lucide-react";
import { useState } from "react";
import type { ModalContentProps } from "@/components/modal/modal-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DialogFooter } from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { distributeVoucherToAllFn, vouchersKeys } from "@/server/api/vouchers";
import type { Voucher } from "@/server/api/vouchers/schema";

export interface DistributeVoucherModalPayload {
	restaurantId: string;
	voucher: Voucher;
}

type DistributeResult = {
	success: boolean;
	message: string;
	inserted_count?: number;
	skipped_count?: number;
	skipped_customers?: Array<{
		voucher_name: string;
		voucher_code: string;
		customers: Array<{
			public_id: string;
			name: string;
			phone: string | null;
			email: string | null;
		}>;
	}>;
};

type Step = "confirm" | "result";

export function DistributeVoucherModal({
	payload,
	close,
}: ModalContentProps<DistributeVoucherModalPayload>) {
	const { restaurantId, voucher } = payload;
	const queryClient = useQueryClient();

	const [step, setStep] = useState<Step>("confirm");
	const [isSubmitting, setIsSubmitting] = useState(false);
	const [result, setResult] = useState<DistributeResult | null>(null);

	const handleDistribute = async () => {
		setIsSubmitting(true);
		try {
			const res = await distributeVoucherToAllFn({
				data: { restaurantId, id: voucher.public_id },
			});
			if (res.success) {
				queryClient.invalidateQueries({
					queryKey: ["customers", "vouchers", restaurantId],
				});
				queryClient.invalidateQueries({
					queryKey: vouchersKeys.lists(restaurantId),
				});
				queryClient.invalidateQueries({
					queryKey: ["voucher-ownership", restaurantId],
				});
			}
			setResult(res);
		} catch {
			setResult({
				success: false,
				message: "An unexpected error occurred",
			});
		} finally {
			setIsSubmitting(false);
			setStep("result");
		}
	};

	if (step === "result" && result) {
		const hasSkipped = (result.skipped_count ?? 0) > 0;
		const isError = !result.success;

		return (
			<div className="flex flex-col gap-4">
				{/* Status alert */}
				{isError ? (
					<div className="flex items-start gap-3 rounded-lg border border-destructive/40 bg-destructive/10 px-4 py-3">
						<XCircle className="mt-0.5 h-5 w-5 shrink-0 text-destructive" />
						<div>
							<p className="font-semibold text-foreground text-sm">
								Distribution failed
							</p>
							<p className="text-muted-foreground text-xs">{result.message}</p>
						</div>
					</div>
				) : hasSkipped ? (
					<div className="flex flex-col gap-3">
						<div className="flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 dark:border-amber-900/40 dark:bg-amber-950/20">
							<AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400" />
							<div>
								<p className="font-semibold text-foreground text-sm">
									Partially distributed
								</p>
								<p className="text-muted-foreground text-xs">
									{result.inserted_count ?? 0} assigned
									{" · "}
									{result.skipped_count} skipped — voucher at capacity
								</p>
							</div>
						</div>

						{/* Skipped customers list */}
						{result.skipped_customers &&
							result.skipped_customers.length > 0 && (
								<div className="flex flex-col gap-2">
									<div className="flex items-center gap-2 px-1">
										<AlertCircle className="h-3.5 w-3.5 text-amber-500" />
										<span className="font-semibold text-muted-foreground text-xs uppercase tracking-wide">
											Skipped customers
										</span>
									</div>
									<ScrollArea className="max-h-[280px]">
										<div className="flex flex-col gap-2 pr-2">
											{result.skipped_customers.map((entry) => (
												<div
													key={entry.voucher_code}
													className="overflow-hidden rounded-lg border bg-card"
												>
													<div className="flex items-center gap-2 border-b bg-muted/50 px-3 py-2">
														<Ticket className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
														<span className="truncate font-medium text-xs">
															{entry.voucher_name}
														</span>
														<Badge
															variant="outline"
															className="shrink-0 font-mono text-xs"
														>
															{entry.voucher_code}
														</Badge>
													</div>
													<div className="divide-y">
														{entry.customers.map((c) => (
															<div
																key={c.public_id}
																className="flex items-center gap-3 px-3 py-2"
															>
																<div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-muted">
																	<Users className="h-3 w-3 text-muted-foreground" />
																</div>
																<div className="min-w-0">
																	<p className="truncate font-medium text-sm">
																		{c.name}
																	</p>
																	<p className="truncate text-muted-foreground text-xs">
																		{c.email ?? c.phone ?? "—"}
																	</p>
																</div>
															</div>
														))}
													</div>
												</div>
											))}
										</div>
									</ScrollArea>
								</div>
							)}
					</div>
				) : (
					<div className="flex items-start gap-3 rounded-lg border border-green-200 bg-green-50 px-4 py-3 dark:border-green-900/40 dark:bg-green-950/20">
						<CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-green-600 dark:text-green-400" />
						<div>
							<p className="font-semibold text-foreground text-sm">
								Distributed successfully
							</p>
							<p className="text-muted-foreground text-xs">
								{result.inserted_count ?? 0} customer
								{(result.inserted_count ?? 0) !== 1 ? "s" : ""} assigned to{" "}
								<span className="font-medium">{voucher.name}</span>
							</p>
						</div>
					</div>
				)}

				<DialogFooter>
					<Button variant="outline" onClick={close}>
						Close
					</Button>
				</DialogFooter>
			</div>
		);
	}

	return (
		<DialogFooter>
			<Button variant="outline" onClick={close} disabled={isSubmitting}>
				Cancel
			</Button>
			<Button onClick={handleDistribute} disabled={isSubmitting}>
				{isSubmitting ? (
					<>
						<Loader2 className="h-4 w-4 animate-spin" />
						Distributing…
					</>
				) : (
					"Distribute Now"
				)}
			</Button>
		</DialogFooter>
	);
}
