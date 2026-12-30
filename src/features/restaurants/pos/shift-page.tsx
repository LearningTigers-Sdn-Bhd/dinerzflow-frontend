import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { ConfirmModal } from "@/components/modal/confirm-modal";
import { Button } from "@/components/ui/button";
import { useModal } from "@/hooks/use-modal";
import { formatToLocal } from "@/lib/datetime";
import { posShiftQueryOptions, usePosShiftAction } from "@/server/api/pos";
import { PAYMENT_METHODS, type PosShift } from "@/server/api/pos/schema";
import type { Restaurant } from "@/server/api/restaurants/schema";
import { DeviceSetup } from "./device-setup";
import { FieldsModal } from "./modals/form-modal";
import { formatMoney } from "./money";
import { removePending } from "./offline";
import { shiftRows } from "./print-rows";
import { PrintModal } from "./receipt";
import { usePendingSales } from "./use-offline";
import { useOpenShift } from "./use-open-shift";
import { usePosRegister } from "./use-pos-register";

export function ShiftPage({
	restaurant,
	canManage,
}: {
	restaurant: Restaurant;
	canManage: boolean;
}) {
	return (
		<div className="grid items-start gap-8 lg:grid-cols-2">
			<div className="grid gap-6">
				<RefusedSales restaurant={restaurant} canManage={canManage} />
				<CurrentShift restaurant={restaurant} />
			</div>
			<DeviceSetup publicId={restaurant.id} canManage={canManage} />
		</div>
	);
}

/** Offline sales the server does not accept, such as one with a wrong date. They would block closing the shift for ever. */
function RefusedSales({
	restaurant,
	canManage,
}: {
	restaurant: Restaurant;
	canManage: boolean;
}) {
	const { open } = useModal();
	const refused = usePendingSales(restaurant.id).filter(({ error }) => error);
	if (refused.length === 0) return null;

	return (
		<section
			aria-labelledby="pos-refused-sales"
			className="grid gap-3 rounded-xl border border-destructive/40 bg-card p-4 text-sm"
		>
			<h2 id="pos-refused-sales" className="font-semibold">
				Offline sales that could not be recorded
			</h2>
			<ul className="divide-y">
				{refused.map(({ sale, error }) => (
					<li key={sale.id} className="flex flex-wrap items-center gap-2 py-2">
						<div className="mr-auto">
							<p className="font-medium">
								Receipt {sale.receipt} · {formatMoney(sale.total)} ·{" "}
								{PAYMENT_METHODS[sale.payment_method]}
							</p>
							<p className="text-muted-foreground">
								{formatToLocal(sale.sold_at, restaurant.timezone)} ·{" "}
								{sale.lines
									.map((line) => `${line.quantity} × ${line.name}`)
									.join(", ")}
							</p>
							<p className="text-destructive">{error}</p>
						</div>
						{canManage && (
							<Button
								size="sm"
								variant="outline"
								onClick={() =>
									open({
										title: `Remove receipt ${sale.receipt}?`,
										description:
											"This sale is only saved on this device. It is tried again by itself, so remove it only after you entered it as a new order.",
										size: "sm",
										Content: ConfirmModal,
										payload: {
											confirmLabel: "Remove",
											variant: "destructive",
											onConfirm: () => removePending(restaurant.id, sale.id),
										},
									})
								}
							>
								Remove
							</Button>
						)}
					</li>
				))}
			</ul>
		</section>
	);
}

function CurrentShift({ restaurant }: { restaurant: Restaurant }) {
	const { open } = useModal();
	const { register } = usePosRegister(restaurant.id);
	const { data: shift, error } = useQuery({
		...posShiftQueryOptions(restaurant.id, register?.id),
		enabled: Boolean(register),
	});
	const action = usePosShiftAction(restaurant.id);
	const openShift = useOpenShift(restaurant.id);
	const pending = usePendingSales(restaurant.id);

	const showSlip = (shown: PosShift) =>
		open({
			title: "Shift report",
			Content: PrintModal,
			payload: {
				rows: shiftRows({
					shift: shown,
					restaurantName: restaurant.name,
					formatTime: (time) => formatToLocal(time, restaurant.timezone),
				}),
			},
		});

	if (error) return <p className="text-destructive">{error.message}</p>;
	if (shift === undefined) {
		return <p className="text-muted-foreground">Loading...</p>;
	}
	if (!shift) {
		return (
			<div className="grid justify-items-center gap-4 py-16 text-center">
				<p className="text-muted-foreground">
					Count the cash in the drawer of {register?.name}, then open the shift
					to take payments.
				</p>
				<Button className="h-11" onClick={openShift}>
					Open shift
				</Button>
			</div>
		);
	}

	const moveCash = (kind: "paid_in" | "paid_out") => {
		const idempotency_key = crypto.randomUUID();
		open({
			title: kind === "paid_in" ? "Add cash" : "Take cash out",
			Content: FieldsModal,
			payload: {
				fields: [
					{ name: "amount", label: "Amount (RM)", type: "money" },
					{ name: "reason", label: "Reason" },
				],
				submitLabel: "Save",
				onSubmit: ({ amount, reason }) =>
					action.mutateAsync({
						type: "movement",
						shift_id: shift.id,
						kind,
						amount,
						reason,
						idempotency_key,
					}),
			},
		});
	};

	const closeShift = () => {
		let closed: PosShift | undefined;
		if (pending.length > 0) {
			toast.error(
				`Offline sales are not recorded yet: ${pending.length}. Close the shift after that, or the cash will not match.`,
			);
			return;
		}
		open({
			title: "Close shift",
			description: "Count the drawer before you type. You cannot reopen it.",
			Content: FieldsModal,
			payload: {
				fields: [
					{ name: "counted_cash", label: "Cash counted (RM)", type: "money" },
					{ name: "closing_note", label: "Note", optional: true },
				],
				submitLabel: "Close shift",
				onSubmit: async ({ counted_cash, closing_note }) => {
					closed = await action.mutateAsync({
						type: "close",
						shift_id: shift.id,
						counted_cash,
						closing_note,
					});
					toast.success(
						closed.variance === undefined
							? "Shift closed"
							: `Shift closed. Difference ${formatMoney(closed.variance)}`,
					);
				},
				onDone: () => closed && showSlip(closed),
			},
		});
	};

	return (
		<div className="grid gap-6">
			<dl className="grid gap-2 rounded-xl border bg-card p-4 text-sm">
				{[
					["Till", shift.register.name],
					["Opened by", shift.opened_by],
					["Opened at", formatToLocal(shift.created_at, restaurant.timezone)],
					["Opening cash", formatMoney(shift.opening_cash)],
					...shift.movements.map((movement) => [
						`${movement.kind === "paid_in" ? "Cash in" : "Cash out"}: ${movement.reason}`,
						formatMoney(movement.amount),
					]),
					...(shift.expected_cash === undefined
						? []
						: [["Expected in drawer", formatMoney(shift.expected_cash)]]),
				].map(([label, value], index) => (
					// biome-ignore lint/suspicious/noArrayIndexKey: two movements can share a label, and rows are only appended.
					<div key={index} className="flex justify-between gap-4">
						<dt className="text-muted-foreground">{label}</dt>
						<dd className="tabular-nums">{value}</dd>
					</div>
				))}
			</dl>
			<div className="flex flex-wrap gap-2">
				<Button variant="outline" onClick={() => moveCash("paid_in")}>
					Add cash
				</Button>
				<Button variant="outline" onClick={() => moveCash("paid_out")}>
					Take cash out
				</Button>
				<Button onClick={closeShift}>Close shift</Button>
			</div>
		</div>
	);
}
