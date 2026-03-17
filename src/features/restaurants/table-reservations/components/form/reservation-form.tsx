import {
	createFormHook,
	createFormHookContexts,
	useStore,
} from "@tanstack/react-form";
import { useQuery } from "@tanstack/react-query";
import { HTTPError } from "ky";
import { useMemo } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { NumberInput } from "@/components/ui/number-input";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useModal } from "@/hooks/use-modal";
import type { Customer } from "@/server/api/customers/schema";
import { tablesQueryOptions } from "@/server/api/table-planning";
import { useSuggestTablesMutation } from "@/server/api/table-reservations";
import type { ReservationFeatureConfig } from "@/server/api/table-reservations/schema";
import {
	addMinutesToTime,
	defaultStartTimeForShift,
	generateTimeSlots,
	getDurationMins,
} from "../../lib/time-utils";
import {
	CreateCustomerMiniModal,
	type CreateCustomerMiniModalPayload,
} from "../../modals/create-customer-mini-modal";
import { CustomerComboBox } from "../../modals/customer-combo-box";
import { TableListComboBox } from "../../modals/table-list-combo-box";
import { TimeSlotSelect } from "../inputs/time-slot-select";

// ── Context & Hook Setup ───────────────────────────────────────────────────────

const {
	fieldContext,
	useFieldContext: useBaseFieldContext,
	formContext,
	useFormContext: useBaseFormContext,
} = createFormHookContexts();

// biome-ignore lint/suspicious/noExplicitAny: manual cast
const useReservationFieldContext = <TData = any>() =>
	useBaseFieldContext<TData>();
// biome-ignore lint/suspicious/noExplicitAny: manual cast
const useReservationFormContext = () => useBaseFormContext() as any; // Still cast to any but we will fix usage below if needed

export { useReservationFieldContext, useReservationFormContext };

// ── Smart Field Components ( fieldContext required ) ───────────────────────────

function PartySizeField() {
	const field = useReservationFieldContext<number>();
	return (
		<div className="space-y-1">
			<Label htmlFor={field.name}>
				Party Size <span className="text-destructive">*</span>
			</Label>
			<NumberInput
				id={field.name}
				variant="int"
				min={1}
				value={field.state.value}
				onChange={field.handleChange}
			/>
			{field.state.meta.errors.length > 0 ? (
				<p className="text-xs text-destructive">
					{field.state.meta.errors.join(", ")}
				</p>
			) : null}
		</div>
	);
}

function CustomerField({
	restaurantId,
	selectedCustomerName,
	onSelectedNameChange,
}: {
	restaurantId: string;
	selectedCustomerName: string;
	onSelectedNameChange: (name: string) => void;
}) {
	const field = useReservationFieldContext<string>();
	const { open } = useModal();

	const openCreateCustomer = () => {
		const miniPayload: CreateCustomerMiniModalPayload = {
			restaurantId,
			onCreated: (customer: Customer) => {
				field.handleChange(customer.public_id);
				onSelectedNameChange(customer.name);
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

	return (
		<CustomerComboBox
			restaurantId={restaurantId}
			value={field.state.value}
			onValueChange={field.handleChange}
			onSelectedNameChange={onSelectedNameChange}
			onCreateCustomer={openCreateCustomer}
			selectedCustomerName={selectedCustomerName}
			errorMessages={field.state.meta.errors
				.map((e) => (typeof e === "string" ? e : e?.message))
				.filter(Boolean)}
		/>
	);
}

function TableField({
	restaurantId,
	sectionId,
	date,
	initialShift,
	initialTableIds = [],
}: {
	restaurantId: string;
	sectionId: string;
	date: string;
	initialShift: "breakfast" | "lunch" | "dinner";
	initialTableIds?: number[];
}) {
	const field = useReservationFieldContext<number[]>();
	const form = useReservationFormContext();
	const suggestMutation = useSuggestTablesMutation(restaurantId);

	const startTime = useStore(
		form.store,
		// biome-ignore lint/suspicious/noExplicitAny: manual cast
		(state: any) => state.values.start_time,
	);
	const shift = useStore(
		form.store,
		// biome-ignore lint/suspicious/noExplicitAny: manual cast
		(state: any) => state.values.shift ?? initialShift,
	);

	const { data: tablesData } = useQuery({
		...tablesQueryOptions(restaurantId, sectionId, date, shift, startTime),
	});

	const handleAutoAssign = async () => {
		const { party_size } = form.state.values;
		try {
			const result = await suggestMutation.mutateAsync({
				date,
				shift,
				time: startTime,
				party_size,
			});
			if (result.data.table_ids.length > 0) {
				field.handleChange(result.data.table_ids);
				toast.success("Tables auto-assigned");
			} else {
				toast.error("No available tables found for this time.");
			}
		} catch (error) {
			let message = "No available tables found for this time.";
			if (error instanceof HTTPError) {
				try {
					const body = await error.response.json<{ errors?: string[] }>();
					if (body?.errors?.[0]) {
						message = body.errors[0];
					}
				} catch {
					// keep fallback message
				}
			}
			toast.error(message);
		}
	};

	const assignedTableIds = useMemo(
		() => new Set(initialTableIds),
		[initialTableIds],
	);
	const availableTables = (tablesData?.data ?? []).filter(
		(t) => t.status === "available" || assignedTableIds.has(t.id),
	);

	return (
		<TableListComboBox
			availableTables={availableTables}
			value={field.state.value}
			onValueChange={field.handleChange}
			errorMessages={field.state.meta.errors
				.map((e) => (typeof e === "string" ? e : e?.message))
				.filter(Boolean)}
			onAutoAssign={handleAutoAssign}
			isSuggesting={suggestMutation.isPending}
		/>
	);
}

const SHIFT_LABELS: Record<string, string> = {
	breakfast: "Breakfast",
	lunch: "Lunch",
	dinner: "Dinner",
};

function ShiftField({
	featureConfig,
	isBreakfastEnabled,
}: {
	featureConfig?: ReservationFeatureConfig;
	isBreakfastEnabled?: boolean;
}) {
	const field = useReservationFieldContext<"breakfast" | "lunch" | "dinner">();
	const form = useReservationFormContext();

	return (
		<div className="space-y-1">
			<Label htmlFor={field.name}>Shift</Label>
			<Select
				value={field.state.value}
				onValueChange={(val) => {
					const nextShift = val as "breakfast" | "lunch" | "dinner";
					field.handleChange(nextShift);
					// When shift changes, update start_time to the default for that shift
					form.setFieldValue(
						"start_time",
						defaultStartTimeForShift(nextShift, featureConfig),
					);
				}}
			>
				<SelectTrigger id={field.name} className="w-full">
					<SelectValue>{SHIFT_LABELS[field.state.value]}</SelectValue>
				</SelectTrigger>
				<SelectContent>
					{isBreakfastEnabled ? (
						<SelectItem value="breakfast">Breakfast</SelectItem>
					) : null}
					<SelectItem value="lunch">Lunch</SelectItem>
					<SelectItem value="dinner">Dinner</SelectItem>
				</SelectContent>
			</Select>
		</div>
	);
}

function TimeField({
	featureConfig,
	initialShift,
}: {
	featureConfig?: ReservationFeatureConfig;
	initialShift: "breakfast" | "lunch" | "dinner";
}) {
	const field = useReservationFieldContext<string>();
	const form = useReservationFormContext();

	const shift = useStore(
		form.store,
		// biome-ignore lint/suspicious/noExplicitAny: manual cast
		(state: any) => state.values.shift ?? initialShift,
	);

	const startTime = useStore(
		form.store,
		// biome-ignore lint/suspicious/noExplicitAny: manual cast
		(state: any) => state.values.start_time,
	);
	const durationMins = getDurationMins(shift, featureConfig);
	const endTimePreview = addMinutesToTime(
		startTime || defaultStartTimeForShift(shift, featureConfig),
		durationMins,
	);

	const slots = useMemo(() => {
		const boundaries = featureConfig?.shift_boundaries;
		let start = "11:00";
		let end = "23:00";

		if (shift === "breakfast") {
			start = featureConfig?.open_hour || "07:00";
			end = boundaries?.breakfast_end_hour || "11:00";
		} else if (shift === "lunch") {
			start = boundaries?.lunch_start_hour || "11:00";
			end = boundaries?.lunch_end_hour || "17:00";
		} else if (shift === "dinner") {
			start = boundaries?.dinner_start_hour || "17:00";
			end = boundaries?.dinner_end_hour || featureConfig?.close_hour || "23:00";
		}

		return generateTimeSlots(start, end);
	}, [featureConfig, shift]);

	return (
		<div className="grid grid-cols-2 gap-3">
			<div className="space-y-1">
				<Label htmlFor={field.name}>
					Start Time <span className="text-destructive">*</span>
				</Label>
				<TimeSlotSelect
					value={field.state.value}
					onValueChange={field.handleChange}
					slots={slots}
					error={field.state.meta.errors.length > 0}
				/>
				{field.state.meta.errors.length > 0 ? (
					<p className="text-xs text-destructive">
						{field.state.meta.errors.join(", ")}
					</p>
				) : null}
			</div>

			<div className="space-y-1">
				<Label htmlFor="end-time-preview">End Time (Auto)</Label>
				<div className="h-9 flex items-center px-3 rounded-md border border-input bg-muted/50 text-sm text-muted-foreground select-none cursor-not-allowed">
					{endTimePreview}
				</div>
				<p className="text-[10px] text-muted-foreground">
					Est. {durationMins} min duration.
				</p>
			</div>
		</div>
	);
}

function NotesField() {
	const field = useReservationFieldContext<string>();
	return (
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
	);
}

// ── Smart Form Components ( formContext required ) ─────────────────────────────

/**
 * Smart Submit Button
 */
function SubmitButton({
	children,
	className,
	disabled,
}: {
	children: React.ReactNode;
	className?: string;
	disabled?: boolean;
}) {
	const form = useReservationFormContext();
	return (
		<form.Subscribe
			// biome-ignore lint/suspicious/noExplicitAny: manual cast
			selector={(state: any) => [state.canSubmit, state.isSubmitting]}
		>
			{([canSubmit, isSubmitting]: [boolean, boolean]) => (
				<Button
					type="submit"
					className={className}
					disabled={disabled || !canSubmit || isSubmitting}
				>
					{isSubmitting ? "Saving..." : children}
				</Button>
			)}
		</form.Subscribe>
	);
}

// ── Exported Composite Hook ───────────────────────────────────────────────────

export const { useAppForm, withForm } = createFormHook({
	fieldContext,
	formContext,
	fieldComponents: {
		PartySize: PartySizeField,
		Customer: CustomerField,
		Tables: TableField,
		Time: TimeField,
		Notes: NotesField,
		Shift: ShiftField,
	},
	formComponents: {
		Submit: SubmitButton,
	},
});
