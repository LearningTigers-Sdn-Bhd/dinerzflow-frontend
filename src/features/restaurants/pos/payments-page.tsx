import { useSuspenseQuery } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useModal } from "@/hooks/use-modal";
import { formatToLocal } from "@/lib/datetime";
import {
	posFailedRefundsQueryOptions,
	posPaymentProfileQueryOptions,
	posUnappliedPaymentsQueryOptions,
	usePosOnlinePaymentAction,
	useSavePosPaymentProfile,
} from "@/server/api/pos";
import { MANUAL_PAYMENT_METHODS } from "@/server/api/pos/schema";
import type { Restaurant } from "@/server/api/restaurants/schema";
import { FieldInputs, FieldsModal } from "./modals/form-modal";
import { formatMoney } from "./money";
import { usePosRegister } from "./use-pos-register";

const SAVED = "Saved. Type to replace it";

export function PaymentsPage({ restaurant }: { restaurant: Restaurant }) {
	const { open } = useModal();
	const { data: profile } = useSuspenseQuery(
		posPaymentProfileQueryOptions(restaurant.id),
	);
	const { data: unapplied } = useSuspenseQuery(
		posUnappliedPaymentsQueryOptions(restaurant.id),
	);
	const { data: failedRefunds } = useSuspenseQuery(
		posFailedRefundsQueryOptions(restaurant.id),
	);
	const { registers, register } = usePosRegister(restaurant.id);
	const save = useSavePosPaymentProfile(restaurant.id);
	const action = usePosOnlinePaymentAction(restaurant.id);
	const [enabled, setEnabled] = useState(profile.enabled);
	const [values, setValues] = useState<Record<string, string>>({
		key_id: profile.key_id ?? "",
		key_secret: "",
		webhook_secret: "",
	});

	const solution = {
		name: "reason",
		label: "What you did, with the Curlec reference",
	};
	const solvePayment = (id: string) =>
		open({
			title: "How did you solve it?",
			description:
				"DinerzFlow does not refund it. Do that in the Curlec dashboard first.",
			Content: FieldsModal,
			payload: {
				fields: [solution],
				submitLabel: "Mark as done",
				onSubmit: ({ reason }) =>
					action.mutateAsync({ type: "handled", id, reason }),
			},
		});
	const solveRefund = (id: string) =>
		open({
			title: "How did the customer get the money?",
			description:
				"Look in the Curlec dashboard first. If the refund is not there, pay the customer, then save this.",
			Content: FieldsModal,
			payload: {
				fields: [
					{
						name: "payment_method",
						label: "Paid back by",
						options: [
							...Object.entries(MANUAL_PAYMENT_METHODS).map(
								([value, label]) => ({ value, label }),
							),
							{ value: "online", label: "Curlec, seen in the dashboard" },
						],
					},
					...(registers.length > 1
						? [
								{
									name: "register_id",
									label: "Till",
									options: registers.map(({ id, name }) => ({
										value: String(id),
										label: name,
									})),
									defaultValue: String(register?.id),
								},
							]
						: []),
					solution,
				],
				submitLabel: "Mark as done",
				onSubmit: ({ reason, payment_method, register_id }) =>
					action.mutateAsync({
						type: "refund_handled",
						id,
						reason,
						payment_method,
						register_id: register_id ? Number(register_id) : register?.id,
					}),
			},
		});

	return (
		<div className="grid gap-8">
			{failedRefunds.length > 0 && (
				<section aria-labelledby="pos-failed-refunds" className="grid gap-3">
					<h2 id="pos-failed-refunds" className="font-semibold text-lg">
						Refunds to check
					</h2>
					<p className="text-muted-foreground text-sm">
						Curlec could not pay these back, or does not confirm them. Look in
						the Curlec dashboard, then pay the customer another way if needed.
					</p>
					<ul className="divide-y rounded-xl border border-destructive/40 bg-card text-sm">
						{failedRefunds.map((refund) => (
							<li
								key={refund.id}
								className="flex flex-wrap items-center gap-2 p-3"
							>
								<div className="mr-auto">
									<p className="font-medium">
										{formatMoney(refund.amount)} · Order #{refund.order_number}
									</p>
									<p className="text-muted-foreground">
										{[
											formatToLocal(refund.created_at, restaurant.timezone),
											refund.gateway_refund_id,
											refund.error ??
												(refund.status !== "bounced" &&
													"Curlec does not confirm it"),
										]
											.filter(Boolean)
											.join(" · ")}
									</p>
								</div>
								<Button
									size="sm"
									variant="outline"
									onClick={() => solveRefund(refund.id)}
								>
									Solve
								</Button>
							</li>
						))}
					</ul>
				</section>
			)}
			{unapplied.length > 0 && (
				<section aria-labelledby="pos-unapplied" className="grid gap-3">
					<h2 id="pos-unapplied" className="font-semibold text-lg">
						Money that is on no bill
					</h2>
					<p className="text-muted-foreground text-sm">
						These customers paid, but the bill could not take it. Try again, or
						refund the payment in the Curlec dashboard and mark it as done.
					</p>
					<ul className="divide-y rounded-xl border border-destructive/40 bg-card text-sm">
						{unapplied.map((payment) => (
							<li
								key={payment.id}
								className="flex flex-wrap items-center gap-2 p-3"
							>
								<div className="mr-auto">
									<p className="font-medium">
										{formatMoney(payment.amount)} · Order #
										{payment.order_number}
									</p>
									<p className="text-muted-foreground">
										{[
											formatToLocal(payment.created_at, restaurant.timezone),
											payment.gateway_payment_id,
											payment.error,
										]
											.filter(Boolean)
											.join(" · ")}
									</p>
								</div>
								<Button
									size="sm"
									variant="outline"
									disabled={action.isPending}
									onClick={() =>
										action.mutate({ type: "retry", id: payment.id })
									}
								>
									Try again
								</Button>
								<Button
									size="sm"
									variant="ghost"
									onClick={() => solvePayment(payment.id)}
								>
									Refunded
								</Button>
							</li>
						))}
					</ul>
				</section>
			)}

			<form
				className="grid gap-4 rounded-xl border bg-card p-4"
				onSubmit={(event) => {
					event.preventDefault();
					save.mutate(
						{ ...values, enabled },
						{
							onSuccess: () => {
								setValues({ ...values, key_secret: "", webhook_secret: "" });
								toast.success("Payment settings saved");
							},
						},
					);
				}}
			>
				<div className="flex items-center gap-3">
					<Switch
						id="pos-online-enabled"
						checked={enabled}
						onCheckedChange={setEnabled}
					/>
					<Label htmlFor="pos-online-enabled">
						Take DuitNow, FPX, card and e-wallet payments through Curlec
					</Label>
				</div>
				<p className="text-muted-foreground text-sm">
					The till shows a QR code, and guests can pay from their table. A bill
					closes only when Curlec confirms the money. The money goes to your own
					Curlec account. Get the keys in the Curlec dashboard, under Account
					and Settings, API keys. Start with test keys.
				</p>
				{profile.enabled && profile.test_mode && (
					<p className="rounded-lg border border-warning/40 bg-warning/20 p-3 text-sm">
						Test keys are in use. No real money moves.
					</p>
				)}
				<div className="grid gap-4 md:grid-cols-2">
					<FieldInputs
						fields={[
							{
								name: "key_id",
								label: "Key ID",
								placeholder: "rzp_test_...",
								optional: !enabled,
							},
							{
								name: "key_secret",
								label: "Key secret",
								type: "password",
								placeholder: profile.has_key_secret ? SAVED : undefined,
								optional: !enabled || profile.has_key_secret,
							},
							{
								name: "webhook_secret",
								label: "Webhook secret (optional)",
								type: "password",
								placeholder: profile.has_webhook_secret ? SAVED : undefined,
								optional: true,
							},
						]}
						values={values}
						onChange={setValues}
					/>
				</div>
				{profile.webhook_url && (
					<p className="text-sm">
						Webhook address, for the event <code>payment_link.paid</code>:{" "}
						<code className="break-all">{profile.webhook_url}</code>
						<span className="block text-muted-foreground">
							Without the webhook, payments are still found within a few
							minutes.
						</span>
					</p>
				)}
				<Button
					type="submit"
					className="justify-self-start"
					disabled={save.isPending}
				>
					{save.isPending ? "Saving..." : "Save"}
				</Button>
			</form>
		</div>
	);
}
