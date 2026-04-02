import { useState } from "react";
import { toast } from "sonner";
import type { ModalContentProps } from "@/components/modal/modal-provider";
import { Button } from "@/components/ui/button";
import { useUpdateReservationMutation } from "@/server/api/table-reservations";
import type { Reservation } from "@/server/api/table-reservations/schema";
import {
	type ReservationFormOutput,
	reservationFormSchema,
} from "@/server/api/table-reservations/schema";
import { useAppForm } from "../components/form/reservation-form";
import { combineDateTime, extractDate, extractTime } from "../lib/time-utils";

export interface EditReservationModalPayload {
	restaurantId: string;
	sectionId: string;
	timezone: string;
	shift: "breakfast" | "lunch" | "dinner";
	reservation: Reservation;
}

export function EditReservationModal({
	payload,
	close,
}: ModalContentProps<EditReservationModalPayload>) {
	const { reservation, restaurantId, sectionId, shift, timezone } = payload;

	const reservationDate = extractDate(reservation.start_time, timezone);
	const initialStartTime = extractTime(reservation.start_time, timezone);
	const initialTableIds = reservation.tables.map((t) => t.id);

	const [selectedCustomerName, setSelectedCustomerName] = useState(
		reservation.customer.name,
	);

	const updateReservation = useUpdateReservationMutation(restaurantId);

	const form = useAppForm({
		defaultValues: {
			customer_id: reservation.customer.public_id,
			party_size: reservation.party_size,
			shift: shift,
			start_time: initialStartTime,
			status: reservation.status,
			notes: reservation.notes ?? "",
			table_ids: initialTableIds,
		} as ReservationFormOutput,
		validators: {
			onChange: reservationFormSchema,
		},
		onSubmit: async ({ value }) => {
			try {
				const fullValues = {
					...value,
					start_time: combineDateTime(
						reservationDate,
						value.start_time,
						timezone,
					),
				};
				await updateReservation.mutateAsync({
					id: reservation.id,
					values: fullValues,
				});
				toast.success("Reservation updated");
				close();
			} catch {
				toast.error("Failed to update reservation");
			}
		},
	});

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
							restaurantId={restaurantId}
							selectedCustomerName={selectedCustomerName}
							onSelectedNameChange={setSelectedCustomerName}
						/>
					)}
				</form.AppField>

				<form.AppField name="party_size">
					{(field) => <field.PartySize />}
				</form.AppField>

				<form.AppField name="start_time">
					{(field) => <field.Time initialShift={shift} />}
				</form.AppField>

				<form.AppField name="table_ids">
					{(field) => (
						<field.Tables
							restaurantId={restaurantId}
							sectionId={sectionId}
							date={reservationDate}
							initialShift={shift}
							initialTableIds={initialTableIds}
						/>
					)}
				</form.AppField>

				<form.AppField name="notes">{(field) => <field.Notes />}</form.AppField>

				<div className="flex items-center justify-end gap-2 pt-4">
					<Button type="button" variant="outline" onClick={close}>
						Cancel
					</Button>
					<form.Submit>Save Changes</form.Submit>
				</div>
			</form>
		</form.AppForm>
	);
}
