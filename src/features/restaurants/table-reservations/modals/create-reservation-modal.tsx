import { useForm } from "@tanstack/react-form";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import type { ModalContentProps } from "@/components/modal/modal-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NumberInput } from "@/components/ui/number-input";
import { Textarea } from "@/components/ui/textarea";
import { useModal } from "@/hooks/use-modal";
import type { Customer } from "@/server/api/customers/schema";
import { tablesQueryOptions } from "@/server/api/table-planning";
import { useCreateReservationMutation } from "@/server/api/table-reservations";
import {
	type ReservationFormOutput,
	reservationFormSchema,
} from "@/server/api/table-reservations/schema";
import {
	CreateCustomerMiniModal,
	type CreateCustomerMiniModalPayload,
} from "./create-customer-mini-modal";
import { CustomerComboBox } from "./customer-combo-box";
import { TableListComboBox } from "./table-list-combo-box";

export interface CreateReservationModalPayload {
	restaurantId: string;
	sectionId: string;
	date: string;
	shift: "lunch" | "dinner";
	/** Pre-select a table (e.g. opened from a table popover) */
	preselectedTableId?: number;
	/** Pre-set the status: "seated" for Walk-in, "pending" for Reserve */
	defaultStatus?: "pending" | "seated";
	/** Carry forward customer selection when returning from mini-modal */
	preselectedCustomerId?: string;
	preselectedCustomerName?: string;
}

export function CreateReservationModal({
	payload,
	close,
}: ModalContentProps<CreateReservationModalPayload>) {
	const { open } = useModal();
	const [selectedCustomerName, setSelectedCustomerName] = useState(
		payload.preselectedCustomerName ?? "",
	);

	const { data: tablesData } = useQuery({
		...tablesQueryOptions(
			payload.restaurantId,
			payload.sectionId,
			payload.date,
			payload.shift,
		),
	});

	const createReservation = useCreateReservationMutation(payload.restaurantId);

	const availableTables = (tablesData?.data ?? []).filter(
		(t) => t.status === "available",
	);

	const initialCustomerId = payload.preselectedCustomerId ?? "";

	const form = useForm({
		defaultValues: {
			customer_id: initialCustomerId,
			party_size: 2,
			start_time: "",
			end_time: "",
			status: payload.defaultStatus ?? "pending",
			notes: "",
			table_ids: payload.preselectedTableId
				? [payload.preselectedTableId]
				: ([] as number[]),
		} as ReservationFormOutput,
		validators: {
			onChange: ({ value }) => {
				const result = reservationFormSchema.safeParse(value);
				if (result.success) return undefined;
				return {
					form: undefined,
					fields: result.error.flatten().fieldErrors,
				};
			},
		},
		onSubmit: async ({ value }) => {
			try {
				await createReservation.mutateAsync(value);
				toast.success("Reservation created");
				close();
			} catch {
				toast.error("Failed to create reservation");
			}
		},
	});

	const openCreateCustomer = () => {
		const miniPayload: CreateCustomerMiniModalPayload = {
			restaurantId: payload.restaurantId,
			onCreated: (customer: Customer) => {
				form.setFieldValue("customer_id", customer.public_id);
				setSelectedCustomerName(customer.name);
				close();
			},
		};

		open({
			title: "New Customer",
			description: "Quickly add a customer to use in this reservation.",
			size: "sm",
			showCloseButton: true,
			Content: CreateCustomerMiniModal,
			payload: miniPayload,
		});
	};

	const isWalkIn = payload.defaultStatus === "seated";
	const submitLabel = isWalkIn ? "Walk-in" : "Reserve";

	return (
		<form action={form.handleSubmit} className="space-y-4 pt-4">
			{/* Customer */}
			<form.Field name="customer_id">
				{(field) => (
					<CustomerComboBox
						restaurantId={payload.restaurantId}
						value={field.state.value ?? ""}
						onValueChange={field.handleChange}
						onSelectedNameChange={setSelectedCustomerName}
						onCreateCustomer={openCreateCustomer}
						selectedCustomerName={selectedCustomerName}
						errorMessages={field.state.meta.errors}
					/>
				)}
			</form.Field>

			{/* Party size */}
			<form.Field name="party_size">
				{(field) => (
					<div className="space-y-1">
						<Label htmlFor="party-size-input">
							Party Size <span className="text-destructive">*</span>
						</Label>
						<NumberInput
							id="party-size-input"
							variant="int"
							min={1}
							value={field.state.value}
							onChange={field.handleChange}
						/>
						{field.state.meta.errors.length > 0 && (
							<p className="text-xs text-destructive">
								{field.state.meta.errors.join(", ")}
							</p>
						)}
					</div>
				)}
			</form.Field>

			{/* Start / End time */}
			<div className="grid grid-cols-2 gap-3">
				<form.Field name="start_time">
					{(field) => (
						<div className="space-y-1">
							<Label htmlFor={field.name}>
								Start Time <span className="text-destructive">*</span>
							</Label>
							<Input
								id={field.name}
								name={field.name}
								type="datetime-local"
								value={field.state.value}
								onBlur={field.handleBlur}
								onChange={(e) => field.handleChange(e.target.value)}
							/>
							{field.state.meta.errors.length > 0 && (
								<p className="text-xs text-destructive">
									{field.state.meta.errors.join(", ")}
								</p>
							)}
						</div>
					)}
				</form.Field>

				<form.Field name="end_time">
					{(field) => (
						<div className="space-y-1">
							<Label htmlFor={field.name}>
								End Time <span className="text-destructive">*</span>
							</Label>
							<Input
								id={field.name}
								name={field.name}
								type="datetime-local"
								value={field.state.value}
								onBlur={field.handleBlur}
								onChange={(e) => field.handleChange(e.target.value)}
							/>
							{field.state.meta.errors.length > 0 && (
								<p className="text-xs text-destructive">
									{field.state.meta.errors.join(", ")}
								</p>
							)}
						</div>
					)}
				</form.Field>
			</div>

			{/* Table assignment (multi-select, popup trigger + chips below) */}
			<form.Field name="table_ids">
				{(field) => (
					<TableListComboBox
						availableTables={availableTables}
						value={field.state.value ?? []}
						onValueChange={field.handleChange}
						errorMessages={field.state.meta.errors}
					/>
				)}
			</form.Field>

			{/* Notes */}
			<form.Field name="notes">
				{(field) => (
					<div className="space-y-1">
						<Label htmlFor={field.name}>Notes</Label>
						<Textarea
							id={field.name}
							name={field.name}
							rows={2}
							value={field.state.value ?? ""}
							onBlur={field.handleBlur}
							onChange={(e) => field.handleChange(e.target.value)}
							placeholder="Dietary restrictions, special requests..."
						/>
					</div>
				)}
			</form.Field>

			{/* Footer: Cancel | Submit */}
			<form.Subscribe
				selector={(state) => [state.canSubmit, state.isSubmitting]}
			>
				{([canSubmit, isSubmitting]) => (
					<div className="flex items-center justify-end gap-2 pt-4">
						<Button type="button" variant="outline" onClick={close}>
							Cancel
						</Button>
						<Button
							type="button"
							disabled={!canSubmit || isSubmitting}
							onClick={() => form.handleSubmit()}
						>
							{isSubmitting ? "Saving..." : submitLabel}
						</Button>
					</div>
				)}
			</form.Subscribe>
		</form>
	);
}
