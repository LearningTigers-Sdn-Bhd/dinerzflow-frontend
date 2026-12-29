import { useQuery, useSuspenseQuery } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { Badge, type BadgeVariant } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "@/components/ui/table";
import { useModal } from "@/hooks/use-modal";
import { formatToLocal, getCurrentLocalDate } from "@/lib/datetime";
import {
	posEinvoiceProfileQueryOptions,
	posEinvoicesQueryOptions,
	usePosEinvoiceAction,
	useSavePosEinvoiceProfile,
} from "@/server/api/pos";
import type {
	PosEinvoice,
	PosEinvoiceProfile,
	PosEinvoiceStatus,
} from "@/server/api/pos/schema";
import type { Restaurant } from "@/server/api/restaurants/schema";
import { PROFILE_FIELDS } from "./einvoice-fields";
import { FieldInputs, FieldsModal } from "./modals/form-modal";
import { formatMoney } from "./money";

export const EINVOICE_STATUS: Record<
	PosEinvoiceStatus,
	{ label: string; variant: BadgeVariant }
> = {
	pending: { label: "Waiting to send", variant: "outline" },
	submitted: { label: "LHDN is checking", variant: "warning" },
	valid: { label: "Accepted", variant: "success" },
	invalid: { label: "Rejected", variant: "destructive" },
	cancelled: { label: "Cancelled", variant: "secondary" },
};

const describeKind = (einvoice: PosEinvoice) => {
	if (einvoice.kind === "consolidated")
		return `All sales of ${einvoice.period}`;
	const order = einvoice.order_number ? ` #${einvoice.order_number}` : "";
	return einvoice.kind === "refund_note" ? `Refund${order}` : `Order${order}`;
};

const lastMonth = (today: string) => {
	const [year, month] = today.split("-").map(Number);
	return month === 1
		? `${year - 1}-12`
		: `${year}-${String(month - 1).padStart(2, "0")}`;
};

function ProfileForm({
	publicId,
	profile,
}: {
	publicId: string;
	profile: PosEinvoiceProfile;
}) {
	const save = useSavePosEinvoiceProfile(publicId);
	const [enabled, setEnabled] = useState(profile.enabled);
	const [values, setValues] = useState<Record<string, string>>(() =>
		Object.fromEntries(
			PROFILE_FIELDS.map(({ name, options }) => [
				name,
				name === "environment"
					? profile.environment
					: (profile.details[name] ?? options?.[0].value ?? ""),
			]),
		),
	);
	const fields = PROFILE_FIELDS.map((field) => ({
		...field,
		// A half filled form may be saved while e-invoicing is still off.
		optional: field.optional || !enabled,
		placeholder:
			field.name === "client_secret" && profile.has_client_secret
				? "Saved. Type to replace it"
				: field.placeholder,
	}));

	return (
		<form
			className="grid gap-4 rounded-xl border bg-card p-4"
			onSubmit={(event) => {
				event.preventDefault();
				save.mutate(
					{ ...values, enabled },
					{
						onSuccess: () => {
							setValues({ ...values, client_secret: "" });
							toast.success("E-invoice settings saved");
						},
					},
				);
			}}
		>
			<div className="flex items-center gap-3">
				<Switch
					id="pos-einvoice-enabled"
					checked={enabled}
					onCheckedChange={setEnabled}
				/>
				<Label htmlFor="pos-einvoice-enabled">
					Send e-invoices to LHDN MyInvois
				</Label>
			</div>
			<p className="text-muted-foreground text-sm">
				Get the Client ID and Secret in the MyInvois portal, under Taxpayer
				Profile, Register ERP. Test with the sandbox first.
			</p>
			<div className="grid gap-4 md:grid-cols-2">
				<FieldInputs fields={fields} values={values} onChange={setValues} />
			</div>
			<Button
				type="submit"
				className="justify-self-start"
				disabled={save.isPending}
			>
				{save.isPending ? "Saving..." : "Save"}
			</Button>
		</form>
	);
}

export function EinvoicePage({ restaurant }: { restaurant: Restaurant }) {
	const { open } = useModal();
	const [page, setPage] = useState(1);
	const { data: profile } = useSuspenseQuery(
		posEinvoiceProfileQueryOptions(restaurant.id),
	);
	const { data: einvoices, error } = useQuery(
		posEinvoicesQueryOptions(restaurant.id, page),
	);
	const action = usePosEinvoiceAction(restaurant.id);
	const needsOwn = profile.needs_own_einvoice;
	const totalPages = einvoices?.meta?.totalPages ?? 1;

	const consolidate = () =>
		open({
			title: "Send the monthly summary",
			description:
				"Reports every sale of the month that has no e-invoice of its own. This also runs by itself early each month.",
			Content: FieldsModal,
			payload: {
				fields: [
					{
						name: "month",
						label: "Month (YYYY-MM)",
						defaultValue: lastMonth(getCurrentLocalDate(restaurant.timezone)),
					},
				],
				submitLabel: "Send",
				onSubmit: ({ month }) =>
					action.mutateAsync({ type: "consolidate", month }),
			},
		});

	const cancel = (einvoice: PosEinvoice) =>
		open({
			title: "Cancel this e-invoice?",
			description: "LHDN allows this for 72 hours. It cannot be undone.",
			Content: FieldsModal,
			payload: {
				fields: [{ name: "reason", label: "Reason" }],
				submitLabel: "Cancel e-invoice",
				destructive: true,
				onSubmit: ({ reason }) =>
					action.mutateAsync({ type: "cancel", id: einvoice.id, reason }),
			},
		});

	return (
		<div className="grid gap-8">
			<ProfileForm publicId={restaurant.id} profile={profile} />

			<section className="grid gap-4" aria-label="E-invoices">
				<div className="flex flex-wrap items-center justify-between gap-2">
					<h2 className="font-semibold">E-invoices</h2>
					<Button
						variant="outline"
						disabled={!profile.enabled}
						onClick={consolidate}
					>
						Send monthly summary
					</Button>
				</div>
				{profile.enabled && needsOwn.length > 0 && (
					<p className="rounded-lg border border-warning/40 bg-warning/20 p-3 text-sm">
						These bills are above RM 10,000 and need an e-invoice in the name of
						the buyer: {needsOwn.map((number) => `#${number}`).join(", ")}
					</p>
				)}
				{error && <p className="text-destructive text-sm">{error.message}</p>}
				{einvoices?.data.length === 0 && (
					<p className="text-muted-foreground text-sm">Nothing sent yet.</p>
				)}
				{einvoices && einvoices.data.length > 0 && (
					<Table>
						<TableHeader>
							<TableRow>
								<TableHead>For</TableHead>
								<TableHead>Buyer</TableHead>
								<TableHead>Created</TableHead>
								<TableHead className="text-right">Amount</TableHead>
								<TableHead>Status</TableHead>
								<TableHead />
							</TableRow>
						</TableHeader>
						<TableBody>
							{einvoices.data.map((einvoice) => (
								<TableRow key={einvoice.id}>
									<TableCell>{describeKind(einvoice)}</TableCell>
									<TableCell>{einvoice.buyer_name}</TableCell>
									<TableCell>
										{formatToLocal(einvoice.created_at, restaurant.timezone)}
									</TableCell>
									<TableCell className="text-right tabular-nums">
										{formatMoney(einvoice.amount)}
									</TableCell>
									<TableCell className="whitespace-normal">
										<Badge variant={EINVOICE_STATUS[einvoice.status].variant}>
											{EINVOICE_STATUS[einvoice.status].label}
										</Badge>
										{einvoice.error && (
											<p className="max-w-xs text-destructive text-xs">
												{einvoice.error}
											</p>
										)}
									</TableCell>
									<TableCell>
										<div className="flex justify-end gap-2">
											{einvoice.share_url && (
												<a
													href={einvoice.share_url}
													target="_blank"
													rel="noreferrer"
													className="self-center text-sm underline"
												>
													View at LHDN
												</a>
											)}
											{["pending", "submitted"].includes(einvoice.status) && (
												<Button
													size="sm"
													variant="outline"
													disabled={action.isPending}
													onClick={() =>
														action.mutate({ type: "refresh", id: einvoice.id })
													}
												>
													Check
												</Button>
											)}
											{einvoice.status === "invalid" &&
												einvoice.kind !== "individual" && (
													<Button
														size="sm"
														variant="outline"
														disabled={action.isPending}
														onClick={() =>
															action.mutate({ type: "resend", id: einvoice.id })
														}
													>
														Send again
													</Button>
												)}
											{einvoice.can_cancel && (
												<Button
													size="sm"
													variant="destructive"
													onClick={() => cancel(einvoice)}
												>
													Cancel
												</Button>
											)}
										</div>
									</TableCell>
								</TableRow>
							))}
						</TableBody>
					</Table>
				)}
				{totalPages > 1 && (
					<div className="flex items-center justify-end gap-2 text-sm">
						<Button
							variant="outline"
							disabled={page === 1}
							onClick={() => setPage(page - 1)}
						>
							Previous
						</Button>
						Page {page} of {totalPages}
						<Button
							variant="outline"
							disabled={page >= totalPages}
							onClick={() => setPage(page + 1)}
						>
							Next
						</Button>
					</div>
				)}
			</section>
		</div>
	);
}
