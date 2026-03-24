import { useForm } from "@tanstack/react-form";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { NumberInput } from "@/components/ui/number-input";
import { extendReservationDurationFn } from "@/server/api/table-reservations/functions";

const schema = z.object({
	additional_minutes: z
		.number()
		.min(1, "Minimum 1 minute")
		.max(120, "Maximum 120 minutes"),
});

export function ExtendDurationModal({
	payload: { restaurantId, reservationPublicId, onSubmit },
	close,
}: {
	payload: {
		restaurantId: string;
		reservationPublicId: string;
		onSubmit: () => Promise<void>;
	};
	close: () => void;
}) {
	const form = useForm({
		defaultValues: {
			additional_minutes: 15,
		},
		validators: {
			onChange: ({ value }) => {
				const result = schema.safeParse(value);
				if (result.success) return undefined;
				return {
					form: undefined,
					fields: result.error.flatten().fieldErrors,
				};
			},
		},
		onSubmit: async ({ value }) => {
			try {
				await extendReservationDurationFn({
					data: {
						restaurantId,
						id: Number.parseInt(reservationPublicId, 10),
						additional_minutes: value.additional_minutes,
					},
				});

				toast.success("Duration extended successfully");
				await onSubmit();
				close();
			} catch (error: unknown) {
				let message = "Failed to extend duration";
				try {
					if (
						error &&
						typeof error === "object" &&
						"response" in error &&
						error.response &&
						typeof error.response === "object" &&
						"json" in error.response &&
						typeof (error.response as { json: unknown }).json === "function"
					) {
						const body = await (
							error.response as {
								json: () => Promise<{ errors?: string[]; message?: string }>;
							}
						).json();
						if (body.errors) {
							message = body.errors.join(", ");
						} else if (body.message) {
							message = body.message;
						}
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
				<form.Field name="additional_minutes">
					{(field) => (
						<Field>
							<FieldLabel>Additional Minutes</FieldLabel>
							<NumberInput
								value={field.state.value}
								onChange={(val) => field.handleChange(val)}
								min={1}
								max={120}
							/>
							{field.state.meta.errors[0] && (
								<FieldError>{field.state.meta.errors[0].toString()}</FieldError>
							)}
						</Field>
					)}
				</form.Field>
			</div>

			<div className="flex justify-end gap-3 pt-2">
				<Button type="button" variant="outline" onClick={close}>
					Cancel
				</Button>
				<form.Subscribe
					selector={(state) => [state.canSubmit, state.isSubmitting]}
				>
					{([canSubmit, isSubmitting]) => (
						<Button type="submit" disabled={!canSubmit || isSubmitting}>
							{isSubmitting ? "Extending..." : "Extend Duration"}
						</Button>
					)}
				</form.Subscribe>
			</div>
		</form>
	);
}
