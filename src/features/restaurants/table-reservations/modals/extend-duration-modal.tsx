import { useForm } from "@tanstack/react-form";
import { toast } from "sonner";
import type { ModalContentProps } from "@/components/modal/modal-provider";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { NumberInput } from "@/components/ui/number-input";
import { useExtendReservationDurationMutation } from "@/server/api/table-reservations";
import type { Reservation } from "@/server/api/table-reservations/schema";

export interface ExtendDurationModalPayload {
	restaurantId: string;
	reservation: Reservation;
}

export function ExtendDurationModal({
	payload,
	close,
}: ModalContentProps<ExtendDurationModalPayload>) {
	const { reservation, restaurantId } = payload;
	const extendDuration = useExtendReservationDurationMutation(restaurantId);

	const form = useForm({
		defaultValues: {
			additional_minutes: 15,
		},
		onSubmit: async ({ value }) => {
			try {
				await extendDuration.mutateAsync({
					id: reservation.id,
					additional_minutes: value.additional_minutes,
				});

				toast.success("Duration extended successfully");
				close();
			} catch (error: any) {
				let message = "Failed to extend duration";
				try {
					const body = await error.response.json();
					if (body.errors) {
						message = body.errors.join(", ");
					} else if (body.message) {
						message = body.message;
					}
				} catch {
					// fallback
				}
				toast.error(message);
			}
		},
	});

	return (
		<form
			onSubmit={(e) => {
				e.preventDefault();
				e.stopPropagation();
				form.handleSubmit();
			}}
			className="space-y-4 pt-4"
		>
			<div className="bg-muted/30 p-4 rounded-xl border space-y-3">
				<div className="flex items-center justify-between gap-4">
					<div className="space-y-1">
						<Label className="text-sm font-bold">Extend by (minutes)</Label>
						<p className="text-xs text-muted-foreground">
							Add extra time to the current booking.
						</p>
					</div>
					<form.Field name="additional_minutes">
						{(field) => (
							<NumberInput
								variant="int"
								min={15}
								max={240}
								step={15}
								value={field.state.value}
								onChange={(v) => field.handleChange(v)}
								className="bg-background w-28 h-10 text-sm font-bold"
							/>
						)}
					</form.Field>
				</div>
			</div>

			<div className="flex items-center justify-end gap-2 pt-2">
				<Button type="button" variant="outline" onClick={close}>
					Cancel
				</Button>
				<form.Subscribe
					selector={(state) => [state.canSubmit, state.isSubmitting]}
				>
					{([canSubmit, isSubmitting]) => (
						<Button
							type="submit"
							className="bg-rose-600 hover:bg-rose-700 text-white min-w-[120px]"
							disabled={!canSubmit || isSubmitting}
						>
							{isSubmitting ? "Extending..." : "Confirm Extension"}
						</Button>
					)}
				</form.Subscribe>
			</div>
		</form>
	);
}
