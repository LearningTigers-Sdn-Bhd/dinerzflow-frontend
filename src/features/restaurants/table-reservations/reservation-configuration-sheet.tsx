import { Settings01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import {
	Sheet,
	SheetContent,
	SheetDescription,
	SheetFooter,
	SheetHeader,
	SheetTitle,
	SheetTrigger,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import { useUpdateReservationConfigMutation } from "@/server/api/restaurants";
import type { Restaurant } from "@/server/api/restaurants/schema";
import type {
	ReservationConfigFormOutput,
	ReservationFeatureConfig,
} from "@/server/api/table-reservations/schema";
import { useAppForm } from "./components/form/reservation-config-form";
import {
	DEFAULT_SHIFT_BOUNDARIES,
	DEFAULT_SHIFT_DURATIONS,
} from "./lib/time-utils";

interface ReservationConfigurationSheetProps {
	restaurant: Restaurant;
	canConfigure: boolean;
}

function getTableReservationFeature(restaurant: Restaurant) {
	return restaurant.features?.find((f) => f.feature === "table_reservation");
}

function buildDefaultValues(restaurant: Restaurant) {
	const feature = getTableReservationFeature(restaurant);
	const config = feature?.config as ReservationFeatureConfig | undefined;

	return {
		open_hour: config?.open_hour ?? DEFAULT_SHIFT_BOUNDARIES.open_hour,
		close_hour: config?.close_hour ?? DEFAULT_SHIFT_BOUNDARIES.close_hour,
		period: {
			breakfast: config?.period?.breakfast ?? DEFAULT_SHIFT_DURATIONS.breakfast,
			lunch: config?.period?.lunch ?? DEFAULT_SHIFT_DURATIONS.lunch,
			dinner: config?.period?.dinner ?? DEFAULT_SHIFT_DURATIONS.dinner,
		},
		shift_boundaries: {
			breakfast_end_hour:
				config?.shift_boundaries?.breakfast_end_hour ??
				DEFAULT_SHIFT_BOUNDARIES.breakfast_end_hour,
			lunch_end_hour:
				config?.shift_boundaries?.lunch_end_hour ??
				DEFAULT_SHIFT_BOUNDARIES.lunch_end_hour,
		},
		breakfast_enabled: typeof config?.period?.breakfast === "number",
	};
}

export function ReservationConfigurationSheet({
	restaurant,
	canConfigure,
}: ReservationConfigurationSheetProps) {
	const [open, setOpen] = useState(false);
	const updateConfig = useUpdateReservationConfigMutation(restaurant.public_id);

	const form = useAppForm({
		defaultValues: buildDefaultValues(restaurant),
		onSubmit: async ({ value }) => {
			const lunchStartHour = value.breakfast_enabled
				? value.shift_boundaries.breakfast_end_hour ||
					DEFAULT_SHIFT_BOUNDARIES.lunch_start_hour
				: value.open_hour;
			const dinnerStartHour = value.shift_boundaries.lunch_end_hour;

			const config: ReservationConfigFormOutput = {
				open_hour: value.open_hour,
				close_hour: value.close_hour,
				period: {
					breakfast: value.breakfast_enabled ? value.period.breakfast : null,
					lunch: value.period.lunch,
					dinner: value.period.dinner,
				},
				shift_boundaries: {
					breakfast_end_hour: value.breakfast_enabled
						? value.shift_boundaries.breakfast_end_hour ||
							DEFAULT_SHIFT_BOUNDARIES.breakfast_end_hour
						: null,
					lunch_start_hour: lunchStartHour,
					lunch_end_hour: value.shift_boundaries.lunch_end_hour,
					dinner_start_hour: dinnerStartHour,
					dinner_end_hour: value.close_hour,
				},
				breakfast_enabled: value.breakfast_enabled,
			};

			try {
				await updateConfig.mutateAsync({ config });
				toast.success("Reservation configuration saved");
				setOpen(false);
			} catch {
				toast.error("Failed to save configuration. Please try again.");
			}
		},
	});

	return (
		<Sheet open={open} onOpenChange={setOpen}>
			<SheetTrigger
				render={
					<Button
						variant="outline"
						size="icon-sm"
						title="Reservation configuration"
						disabled={!canConfigure}
					/>
				}
			>
				<HugeiconsIcon
					icon={Settings01Icon}
					strokeWidth={2}
					className="size-4"
				/>
				<span className="sr-only">Reservation configuration</span>
			</SheetTrigger>

			<SheetContent
				side="right"
				className="flex w-full flex-col gap-0 p-0 sm:max-w-lg"
			>
				<SheetHeader className="h-27.5 shrink-0 border-b px-5 py-5">
					<SheetTitle className="text-lg">Reservation Configuration</SheetTitle>
					<SheetDescription className="text-xs leading-tight">
						Configure operating hours, shift windows, and slot durations for
						table reservations.
					</SheetDescription>
				</SheetHeader>

				<form.AppForm>
					<ScrollArea className="h-[calc(100dvh-230px)] flex-1">
						<form
							id="reservation-config-form"
							onSubmit={(e) => {
								e.preventDefault();
								e.stopPropagation();
								form.handleSubmit();
							}}
							className="flex flex-col gap-5 p-5"
						>
							{/* ── Operating Hours ─────────────────────────────────── */}
							<section className="space-y-3">
								<div className="flex items-center gap-2">
									<div className="size-1.5 rounded-full bg-rose-500" />
									<h3 className="font-bold text-[11px] text-muted-foreground uppercase tracking-widest">
										Operating Hours
									</h3>
								</div>
								<div className="grid grid-cols-2 gap-3 rounded-lg border bg-muted/20 p-3">
									<form.AppField name="open_hour">
										{(field) => <field.Time label="Open Time" />}
									</form.AppField>

									<form.AppField name="close_hour">
										{(field) => <field.Time label="Close Time" />}
									</form.AppField>
								</div>
							</section>

							<Separator className="opacity-50" />

							{/* ── Breakfast Shift (optional) ──────────────────────── */}
							<section className="space-y-3">
								<div className="flex items-center justify-between">
									<div className="flex items-center gap-2">
										<div className="size-1.5 rounded-full bg-rose-500" />
										<h3 className="font-bold text-[11px] text-muted-foreground uppercase tracking-widest">
											Breakfast Shift
										</h3>
									</div>
									<form.AppField name="breakfast_enabled">
										{(field) => <field.Toggle label="Active" />}
									</form.AppField>
								</div>

								<form.Subscribe selector={(s) => s.values.breakfast_enabled}>
									{(enabled) => (
										<div
											className={cn(
												"grid gap-3 transition-all duration-200",
												enabled
													? "h-auto opacity-100"
													: "pointer-events-none opacity-40 grayscale-[0.5]",
											)}
										>
											<div className="grid grid-cols-2 gap-3 rounded-lg border bg-muted/20 p-3">
												<div className="space-y-1">
													<Label className="text-muted-foreground text-xs">
														Start Time
													</Label>
													<form.Subscribe selector={(s) => s.values.open_hour}>
														{(openHour) => (
															<div className="flex h-8 cursor-not-allowed select-none items-center rounded-lg border border-input bg-muted/50 px-2.5 text-muted-foreground text-xs">
																{openHour}
															</div>
														)}
													</form.Subscribe>
												</div>

												<form.AppField name="shift_boundaries.breakfast_end_hour">
													{(field) => <field.Time label="End Time" />}
												</form.AppField>
											</div>

											<form.AppField name="period.breakfast">
												{(field) => <field.Duration label="Slot Duration" />}
											</form.AppField>
										</div>
									)}
								</form.Subscribe>
							</section>

							<Separator className="opacity-50" />

							{/* ── Lunch Shift ──────────────────────────────────────── */}
							<section className="space-y-3">
								<div className="flex items-center gap-2">
									<div className="size-1.5 rounded-full bg-rose-500" />
									<h3 className="font-bold text-[11px] text-muted-foreground uppercase tracking-widest">
										Lunch Shift
									</h3>
								</div>

								<div className="grid grid-cols-2 gap-3 rounded-lg border bg-muted/20 p-3">
									<form.Subscribe
										selector={(s) => [
											s.values.breakfast_enabled,
											s.values.shift_boundaries.breakfast_end_hour,
											s.values.open_hour,
										]}
									>
										{([enabled, breakEnd, openHour]) => {
											const derivedStart =
												(enabled ? breakEnd : openHour) ?? "";
											return (
												<div className="space-y-1">
													<Label className="text-muted-foreground text-xs">
														Start Time
													</Label>
													<div className="flex h-8 cursor-not-allowed select-none items-center rounded-lg border border-input bg-muted/50 px-2.5 text-muted-foreground text-xs">
														{derivedStart as string}
													</div>
													<p className="text-[10px] text-muted-foreground italic">
														{enabled ? "Matches Breakfast" : "Matches Open"}
													</p>
												</div>
											);
										}}
									</form.Subscribe>

									<form.AppField name="shift_boundaries.lunch_end_hour">
										{(field) => <field.Time label="End Time" />}
									</form.AppField>
								</div>

								<form.AppField name="period.lunch">
									{(field) => <field.Duration label="Slot Duration" />}
								</form.AppField>
							</section>

							<Separator className="opacity-50" />

							{/* ── Dinner Shift ─────────────────────────────────────── */}
							<section className="space-y-3">
								<div className="flex items-center gap-2">
									<div className="size-1.5 rounded-full bg-rose-500" />
									<h3 className="font-bold text-[11px] text-muted-foreground uppercase tracking-widest">
										Dinner Shift
									</h3>
								</div>

								<div className="grid grid-cols-2 gap-3 rounded-lg border bg-muted/20 p-3">
									<form.Subscribe
										selector={(s) => s.values.shift_boundaries.lunch_end_hour}
									>
										{(lunchEnd) => (
											<div className="space-y-1">
												<Label className="text-muted-foreground text-xs">
													Start Time
												</Label>
												<div className="flex h-8 cursor-not-allowed select-none items-center rounded-lg border border-input bg-muted/50 px-2.5 text-muted-foreground text-xs">
													{lunchEnd}
												</div>
												<p className="text-[10px] text-muted-foreground italic">
													Matches Lunch
												</p>
											</div>
										)}
									</form.Subscribe>

									<div className="space-y-1">
										<Label className="text-muted-foreground text-xs">
											End Time
										</Label>
										<form.Subscribe selector={(s) => s.values.close_hour}>
											{(closeHour) => (
												<div className="flex h-8 cursor-not-allowed select-none items-center rounded-lg border border-input bg-muted/50 px-2.5 text-muted-foreground text-xs">
													{closeHour}
												</div>
											)}
										</form.Subscribe>
										<p className="text-[10px] text-muted-foreground italic">
											Matches Close Time
										</p>
									</div>
								</div>

								<form.AppField name="period.dinner">
									{(field) => <field.Duration label="Slot Duration" />}
								</form.AppField>
							</section>
						</form>
					</ScrollArea>
				</form.AppForm>

				<SheetFooter className="h-30 shrink-0 border-t bg-muted/10 px-5 py-4">
					<form.Subscribe
						selector={(state) => [state.canSubmit, state.isSubmitting] as const}
					>
						{([canSubmit, isSubmitting]) => (
							<div className="flex w-full flex-col gap-2">
								<Button
									type="submit"
									form="reservation-config-form"
									disabled={!canSubmit || isSubmitting}
									className="h-9 w-full bg-rose-600 font-semibold text-white text-xs hover:bg-rose-700"
								>
									{isSubmitting ? "Saving..." : "Save Changes"}
								</Button>
								<Button
									type="button"
									variant="outline"
									onClick={() => setOpen(false)}
									disabled={isSubmitting}
									className="h-9 w-full text-xs"
								>
									Cancel
								</Button>
							</div>
						)}
					</form.Subscribe>
				</SheetFooter>
			</SheetContent>
		</Sheet>
	);
}
