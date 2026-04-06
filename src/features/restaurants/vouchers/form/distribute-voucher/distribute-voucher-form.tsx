import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, ChevronLeft, ChevronRight, Ticket, Users } from "lucide-react";
import { useCallback, useMemo, useState } from "react";
import { toast } from "sonner";
import type { ModalContentProps } from "@/components/modal/modal-provider";
import { Button } from "@/components/ui/button";
import { DialogFooter } from "@/components/ui/dialog";
import { Heading } from "@/components/ui/heading";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import type { Customer } from "@/server/api/customers/schema";
import {
	distributeVoucherToCustomersFn,
	getVoucherOwnershipFn,
	vouchersKeys,
} from "@/server/api/vouchers";
import type { Voucher } from "@/server/api/vouchers/schema";
import { CustomersPickerTable } from "./customer-table";
import { VoucherPickerTable } from "./voucher-table";

interface DistributeVoucherFormPayload {
	restaurantId: string;
	initialVouchers?: Voucher[];
}

type Step = 1 | 2 | 3;

export function DistributeVoucherForm({
	payload,
	close,
}: ModalContentProps<DistributeVoucherFormPayload>) {
	const { restaurantId, initialVouchers } = payload;
	const queryClient = useQueryClient();

	const [step, setStep] = useState<Step>(
		initialVouchers && initialVouchers.length > 0 ? 2 : 1,
	);
	const [selectedVouchers, setSelectedVouchers] = useState<
		Map<string, Voucher>
	>(new Map(initialVouchers?.map((v) => [v.public_id, v]) ?? []));
	const [selectedCustomers, setSelectedCustomers] = useState<
		Map<string, Customer>
	>(new Map());
	const [isSubmitting, setIsSubmitting] = useState(false);

	// Derive stable array of selected voucher IDs for the ownership query
	const selectedVoucherIds = useMemo(
		() => [...selectedVouchers.keys()].sort(),
		[selectedVouchers],
	);

	// Fetch ownership data as soon as vouchers are selected (before step 2 even loads).
	// Results appear on rows once resolved — no blocking.
	const { data: ownershipData } = useQuery({
		queryKey: ["voucher-ownership", restaurantId, selectedVoucherIds],
		queryFn: () =>
			getVoucherOwnershipFn({
				data: { restaurantId, voucherIds: selectedVoucherIds },
			}),
		enabled: selectedVoucherIds.length > 0,
		staleTime: 30_000,
	});

	const ownershipMap = useMemo<Map<string, string[]>>(() => {
		const raw = ownershipData?.data?.ownership;
		if (!raw) return new Map();
		return new Map(Object.entries(raw));
	}, [ownershipData]);

	const handleVoucherSelectionChange = useCallback(
		(updated: Map<string, Voucher>) => setSelectedVouchers(updated),
		[],
	);

	const handleCustomerSelectionChange = useCallback(
		(updated: Map<string, Customer>) => {
			const selectedCustomerIds = [...updated.keys()];

			for (const v of selectedVouchers.values()) {
				if (!v.is_limited) continue;

				const customerIdsWithVoucher = new Set(
					ownershipMap.get(v.public_id) ?? [],
				);
				const requiredSlots = selectedCustomerIds.filter(
					(customerId) => !customerIdsWithVoucher.has(customerId),
				).length;

				const cap =
					v.available_count !== null && v.available_count !== undefined
						? v.available_count
						: (v.count_limit ?? Infinity);

				if (requiredSlots > cap) {
					const slotLabel = cap === 1 ? "slot" : "slots";
					toast.error(
						`"${v.name}" only has ${cap} ${slotLabel} remaining for new recipients`,
					);
					return;
				}
			}

			setSelectedCustomers(updated);
		},
		[selectedVouchers, ownershipMap],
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
				queryClient.invalidateQueries({
					queryKey: ["customers", "vouchers", restaurantId],
				});
				queryClient.invalidateQueries({
					queryKey: vouchersKeys.lists(restaurantId),
				});
				queryClient.invalidateQueries({
					queryKey: ["voucher-ownership", restaurantId],
				});
				close();
				toast.success(result.message || "Vouchers distributed successfully");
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

	return (
		<div className="flex flex-col h-full min-h-0">
			{/* Step indicator */}
			<div className="flex items-center justify-center px-6 pb-4 pt-1">
				<div className="flex w-full max-w-sm items-center">
					{[
						{ id: 1, icon: Ticket, label: "Vouchers" },
						{ id: 2, icon: Users, label: "Customers" },
						{ id: 3, icon: ChevronRight, label: "Confirm" },
					].map((s, i) => (
						<div key={s.id} className="flex flex-1 items-center">
							<div className="flex flex-col items-center gap-1 flex-shrink-0">
								<div
									className={cn(
										"flex h-8 w-8 items-center justify-center rounded-md border-2 text-xs font-bold transition-colors",
										step === s.id
											? "border-primary bg-primary text-primary-foreground"
											: step > s.id
												? "border-primary/40 bg-primary/10 text-primary"
												: "border-muted text-muted-foreground",
									)}
								>
									<s.icon className="h-4 w-4" />
								</div>
								<span
									className={cn(
										"hidden text-xs font-medium sm:block whitespace-nowrap",
										step === s.id ? "text-foreground" : "text-muted-foreground",
									)}
								>
									{s.label}
								</span>
							</div>
							{i < 2 && <div className="mx-3 h-px flex-1 bg-muted" />}
						</div>
					))}
				</div>
			</div>

			{/* Scrollable body */}
			<div className="flex-1 overflow-y-auto pb-0">
				<div className="container max-w-7xl mx-auto">
					{/* Step 1 — Select Vouchers */}
					<div className={cn("p-1", step !== 1 && "hidden")}>
						<div className="mb-4">
							<Heading icon={Ticket} title="Select Vouchers">
								{voucherCount > 0 && (
									<span className="text-xs text-muted-foreground font-medium">
										{voucherCount} selected
									</span>
								)}
							</Heading>
						</div>
						<VoucherPickerTable
							restaurantId={restaurantId}
							selectedIds={selectedVouchers}
							onSelectionChange={handleVoucherSelectionChange}
						/>
					</div>

					{/* Step 2 — Select Customers */}
					<div className={cn("p-1", step !== 2 && "hidden")}>
						<div className="mb-4">
							<Heading icon={Users} title="Select Customers">
								{customerCount > 0 && (
									<span className="text-xs text-muted-foreground font-medium">
										{customerCount} selected
									</span>
								)}
							</Heading>
						</div>
						<CustomersPickerTable
							restaurantId={restaurantId}
							selectedIds={selectedCustomers}
							onSelectionChange={handleCustomerSelectionChange}
							ownershipMap={ownershipMap}
							selectedVouchersCount={selectedVouchers.size}
						/>
					</div>

					{/* Step 3 — Confirmation */}
					{step === 3 && (
						<div className="p-1 flex flex-col gap-4">
							{/* Summary callout */}
							<div className="rounded-lg border border-border bg-muted/40 px-4 py-3 flex items-center gap-3">
								<div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-primary/10">
									<ChevronRight className="h-4 w-4 text-primary" />
								</div>
								<div>
									<p className="text-sm font-semibold text-foreground">
										Ready to distribute
									</p>
									<p className="text-xs text-muted-foreground">
										{voucherCount} voucher{voucherCount !== 1 ? "s" : ""} will
										be sent to {customerCount} customer
										{customerCount !== 1 ? "s" : ""}
									</p>
								</div>
							</div>

							{/* Scrollable two-column grid */}
							<ScrollArea className="h-[calc(100vh-300px)]">
								<div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pr-3">
									<section className="flex flex-col gap-2">
										<div className="flex items-center gap-2 px-1">
											<Ticket className="h-4 w-4 text-muted-foreground" />
											<span className="text-sm font-semibold">
												Vouchers ({voucherCount})
											</span>
										</div>
										<div className="rounded-lg border bg-card divide-y overflow-hidden">
											{[...selectedVouchers.values()].map((v) => (
												<div
													key={v.public_id}
													className="flex items-center gap-3 px-4 py-3 hover:bg-muted/40 transition-colors"
												>
													<div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-primary/10">
														<Ticket className="h-3.5 w-3.5 text-primary" />
													</div>
													<div className="min-w-0">
														<p className="text-sm font-medium truncate">
															{v.name}
														</p>
														<p className="text-xs text-muted-foreground font-mono truncate">
															{v.code}
														</p>
													</div>
												</div>
											))}
										</div>
									</section>

									<section className="flex flex-col gap-2">
										<div className="flex items-center gap-2 px-1">
											<Users className="h-4 w-4 text-muted-foreground" />
											<span className="text-sm font-semibold">
												Customers ({customerCount})
											</span>
										</div>
										<div className="rounded-lg border bg-card divide-y overflow-hidden">
											{[...selectedCustomers.values()].map((c) => (
												<div
													key={c.public_id}
													className="flex items-center gap-3 px-4 py-3 hover:bg-muted/40 transition-colors"
												>
													<div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary/10">
														<Users className="h-3.5 w-3.5 text-primary" />
													</div>
													<div className="min-w-0">
														<p className="text-sm font-medium truncate">
															{c.name}
														</p>
														<p className="text-xs text-muted-foreground truncate">
															{c.email ?? c.phone ?? "—"}
														</p>
													</div>
												</div>
											))}
										</div>
									</section>
								</div>
							</ScrollArea>

							<div className="flex items-center justify-center gap-3">
								<Button
									type="button"
									variant="outline"
									size="lg"
									onClick={() => setStep(2)}
									disabled={isSubmitting}
								>
									<ChevronLeft className="h-4 w-4" />
									Back
								</Button>
								<Button
									onClick={handleDistribute}
									disabled={isSubmitting}
									size="lg"
									className="font-semibold"
								>
									<Check className="h-4 w-4" />
									{isSubmitting ? "Distributing…" : "Confirm Distribute"}
								</Button>
							</div>
						</div>
					)}
				</div>
			</div>

			{/* Step 1 footer */}
			{step === 1 && (
				<DialogFooter className="shrink-0 flex items-center justify-between border-t bg-muted/30 p-4">
					<div className="hidden md:flex items-center gap-3 text-xs text-muted-foreground font-medium min-w-0">
						<span>
							<span className="font-semibold text-foreground">
								{voucherCount}
							</span>{" "}
							voucher{voucherCount !== 1 ? "s" : ""} selected
						</span>
						{voucherCount > 0 && (
							<>
								<span className="text-border">·</span>
								<button
									type="button"
									className="underline hover:text-foreground transition-colors"
									onClick={() => setSelectedVouchers(new Map())}
								>
									Clear
								</button>
							</>
						)}
					</div>
					<div className="flex w-full items-center justify-end gap-3 md:w-auto">
						<Button type="button" variant="outline" onClick={close}>
							Cancel
						</Button>
						<Button
							onClick={() => setStep(2)}
							disabled={voucherCount === 0}
							className="font-semibold"
						>
							Next
							<ChevronRight className="ml-1 h-4 w-4" />
						</Button>
					</div>
				</DialogFooter>
			)}

			{/* Step 2 footer */}
			{step === 2 && (
				<DialogFooter className="shrink-0 flex items-center justify-between border-t bg-muted/30 p-4">
					<div className="hidden md:flex items-center gap-3 text-xs text-muted-foreground font-medium min-w-0">
						<span>
							<span className="font-semibold text-foreground">
								{customerCount}
							</span>{" "}
							customer{customerCount !== 1 ? "s" : ""} selected
						</span>
						{customerCount > 0 && (
							<>
								<span className="text-border">·</span>
								<button
									type="button"
									className="underline hover:text-foreground transition-colors"
									onClick={() => setSelectedCustomers(new Map())}
								>
									Clear
								</button>
							</>
						)}
					</div>
					<div className="flex w-full items-center justify-end gap-3 md:w-auto">
						<Button type="button" variant="outline" onClick={() => setStep(1)}>
							<ChevronLeft className="mr-1 h-4 w-4" />
							Previous
						</Button>
						<Button
							onClick={() => setStep(3)}
							disabled={customerCount === 0}
							className="font-semibold"
						>
							Next
							<ChevronRight className="ml-1 h-4 w-4" />
						</Button>
					</div>
				</DialogFooter>
			)}
		</div>
	);
}
