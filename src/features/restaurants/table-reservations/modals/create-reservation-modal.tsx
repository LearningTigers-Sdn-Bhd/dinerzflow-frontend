import { useState } from "react";
import { toast } from "sonner";
import type { ModalContentProps } from "@/components/modal/modal-provider";
import { Button } from "@/components/ui/button";
import { useCreateReservationMutation } from "@/server/api/table-reservations";
import {
	type ReservationFeatureConfig,
	type ReservationFormOutput,
	reservationFormSchema,
} from "@/server/api/table-reservations/schema";
import { useAppForm } from "../components/form/reservation-form";
import { combineDateTime, defaultStartTimeForShift } from "../lib/time-utils";

export interface CreateReservationModalPayload {
	restaurantId: string;
	sectionId: string;
	date: string;
	timezone: string;
	shift: "breakfast" | "lunch" | "dinner";
	featureConfig?: ReservationFeatureConfig;
	time?: string;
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
	const [selectedCustomerName, setSelectedCustomerName] = useState(
		payload.preselectedCustomerName ?? "",
	);

	const initialCustomerId =
		typeof payload.preselectedCustomerId === "string"
			? payload.preselectedCustomerId
			: "";

	const createReservation = useCreateReservationMutation(payload.restaurantId);

	const form = useAppForm({
		defaultValues: {
			customer_id: initialCustomerId,
			party_size: 2,
			shift: payload.shift,
			start_time:
				payload.time ||
				defaultStartTimeForShift(payload.shift, payload.featureConfig),
			status: payload.defaultStatus ?? "pending",
			notes: "",
			table_ids: payload.preselectedTableId
				? [payload.preselectedTableId]
				: ([] as number[]),
		} as ReservationFormOutput,
		validators: {
			onChange: reservationFormSchema,
		},
		onSubmit: async ({ value }) => {
			try {
				const fullValues = {
					...value,
					start_time: combineDateTime(
						payload.date,
						value.start_time,
						payload.timezone,
					),
				};
				await createReservation.mutateAsync(fullValues);
				toast.success("Reservation created");
				close();
			} catch {
				toast.error("Failed to create reservation");
			}
		},
	});

	const isWalkIn = payload.defaultStatus === "seated";
	const submitLabel = isWalkIn ? "Walk-in" : "Reserve";

	return (
		<form.AppForm>
			<form
				onSubmit={(e) => {
					e.preventDefault();
					e.stopPropagation();
					form.handleSubmit();
				}}
				className="space-y-4 pt-4"
			>
				<form.AppField name="customer_id">
					{(field) => (
						<field.Customer
							restaurantId={payload.restaurantId}
							selectedCustomerName={selectedCustomerName}
							onSelectedNameChange={setSelectedCustomerName}
						/>
					)}
				</form.AppField>

				<form.AppField name="party_size">
					{(field) => <field.PartySize />}
				</form.AppField>

				<form.AppField name="shift">
					{(field) => (
						<field.Shift
							featureConfig={payload.featureConfig}
							isBreakfastEnabled={Boolean(
								payload.featureConfig?.period?.breakfast,
							)}
						/>
					)}
				</form.AppField>

				<form.AppField name="table_ids">
					{(field) => (
						<field.Tables
							restaurantId={payload.restaurantId}
							sectionId={payload.sectionId}
							date={payload.date}
							initialShift={payload.shift}
						/>
					)}
				</form.AppField>

				<form.AppField name="start_time">
					{(field) => (
						<field.Time
							featureConfig={payload.featureConfig}
							initialShift={payload.shift}
						/>
					)}
				</form.AppField>

				<form.AppField name="notes">{(field) => <field.Notes />}</form.AppField>

				<div className="flex items-center justify-end gap-2 pt-4">
					<Button type="button" variant="outline" onClick={close}>
						Cancel
					</Button>
					<form.Submit>{submitLabel}</form.Submit>
				</div>
			</form>
		</form.AppForm>
	);
}
