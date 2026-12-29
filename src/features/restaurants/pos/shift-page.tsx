import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useModal } from "@/hooks/use-modal";
import { formatToLocal } from "@/lib/datetime";
import { posShiftQueryOptions, usePosShiftAction } from "@/server/api/pos";
import type { Restaurant } from "@/server/api/restaurants/schema";
import { DeviceSetup } from "./device-setup";
import { FieldsModal } from "./modals/form-modal";
import { formatMoney } from "./money";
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
			<CurrentShift restaurant={restaurant} />
			<DeviceSetup publicId={restaurant.id} canManage={canManage} />
		</div>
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
				<Button
					className="h-11"
					onClick={() =>
						open({
							title: "Open shift",
							Content: FieldsModal,
							payload: {
								fields: [
									{
										name: "opening_cash",
										label: "Cash in the drawer (RM)",
										type: "money",
									},
								],
								submitLabel: "Open shift",
								onSubmit: ({ opening_cash }) =>
									action.mutateAsync({
										type: "open",
										opening_cash,
										register_id: register?.id,
									}),
							},
						})
					}
				>
					Open shift
				</Button>
			</div>
		);
	}

	const moveCash = (kind: "paid_in" | "paid_out") =>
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
					}),
			},
		});

	const closeShift = () =>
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
					const closed = await action.mutateAsync({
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
			},
		});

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
