import { Settings01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useForm } from "@tanstack/react-form";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NumberInput } from "@/components/ui/number-input";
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
		open_hour: config?.open_hour ?? "07:00",
		close_hour: config?.close_hour ?? "23:00",
		period: {
			breakfast: config?.period?.breakfast ?? null,
			lunch: config?.period?.lunch ?? 60,
			dinner: config?.period?.dinner ?? 75,
		},
		shift_boundaries: {
			breakfast_end_hour:
				config?.shift_boundaries?.breakfast_end_hour ?? "12:00",
			lunch_start_hour: config?.shift_boundaries?.lunch_start_hour ?? "11:00",
			lunch_end_hour: config?.shift_boundaries?.lunch_end_hour ?? "17:00",
			dinner_start_hour: config?.shift_boundaries?.dinner_start_hour ?? "17:00",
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

	const form = useForm({
		defaultValues: buildDefaultValues(restaurant),
		onSubmit: async ({ value }) => {
			const config: ReservationConfigFormOutput = {
				open_hour: value.open_hour,
				close_hour: value.close_hour,
				period: {
					breakfast: value.breakfast_enabled
						? (value.period.breakfast ?? 45)
						: null,
					lunch: value.period.lunch,
					dinner: value.period.dinner,
				},
				shift_boundaries: {
					breakfast_end_hour: value.breakfast_enabled
						? value.shift_boundaries.breakfast_end_hour || "11:00"
						: null,
					lunch_start_hour: value.shift_boundaries.lunch_start_hour,
					lunch_end_hour: value.shift_boundaries.lunch_end_hour,
					dinner_start_hour: value.shift_boundaries.dinner_start_hour,
					dinner_end_hour: value.close_hour,
				},
				breakfast_enabled: value.breakfast_enabled,
			};

			try {
				await updateConfig.mutateAsync({
					config,
				});
				toast.success("Reservation configuration saved");
				setOpen(false);
			} catch {
				toast.error("Failed to save configuration. Please try again.");
			}
		},
	});

	// Field linking logic
	return (
		<Sheet open={open} onOpenChange={setOpen}>
			{/* ... rest of the component ... */}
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
				className="w-full sm:max-w-lg flex flex-col gap-0 p-0"
			>
				<SheetHeader className="px-5 py-5 border-b shrink-0 h-[110px]">
					<SheetTitle className="text-lg">Reservation Configuration</SheetTitle>
					<SheetDescription className="text-xs leading-tight">
						Configure operating hours, shift windows, and slot durations for
						table reservations.
					</SheetDescription>
				</SheetHeader>

				<ScrollArea className="h-[calc(100dvh-230px)] flex-1">
					<form
						id="reservation-config-form"
						onSubmit={(e) => {
							e.preventDefault();
							form.handleSubmit();
						}}
						className="flex flex-col gap-5 p-5"
					>
						{/* ── Operating Hours ─────────────────────────────────── */}
						<section className="space-y-3">
							<div className="flex items-center gap-2">
								<div className="size-1.5 rounded-full bg-rose-500" />
								<h3 className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">
									Operating Hours
								</h3>
							</div>
							<div className="grid grid-cols-2 gap-3 bg-muted/20 p-3 rounded-lg border">
								<form.Field name="open_hour">
									{(field) => (
										<div className="space-y-1">
											<Label htmlFor={field.name} className="text-xs">
												Open Time
											</Label>
											<Input
												id={field.name}
												name={field.name}
												type="time"
												value={field.state.value}
												onBlur={field.handleBlur}
												onChange={(e) => field.handleChange(e.target.value)}
												className="bg-background h-8 text-xs"
											/>
											{field.state.meta.errors.length > 0 && (
												<p className="text-[10px] text-destructive">
													{field.state.meta.errors.join(", ")}
												</p>
											)}
										</div>
									)}
								</form.Field>

								<form.Field name="close_hour">
									{(field) => (
										<div className="space-y-1">
											<Label htmlFor={field.name} className="text-xs">
												Close Time
											</Label>
											<Input
												id={field.name}
												name={field.name}
												type="time"
												value={field.state.value}
												onBlur={field.handleBlur}
												onChange={(e) => field.handleChange(e.target.value)}
												className="bg-background h-8 text-xs"
											/>
											{field.state.meta.errors.length > 0 && (
												<p className="text-[10px] text-destructive">
													{field.state.meta.errors.join(", ")}
												</p>
											)}
										</div>
									)}
								</form.Field>
							</div>
						</section>

						<Separator className="opacity-50" />

						{/* ── Breakfast Shift (optional) ──────────────────────── */}
						<section className="space-y-3">
							<div className="flex items-center justify-between">
								<div className="flex items-center gap-2">
									<div className="size-1.5 rounded-full bg-rose-500" />
									<h3 className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">
										Breakfast Shift
									</h3>
								</div>
								<form.Field name="breakfast_enabled">
									{(field) => (
										<div className="flex items-center gap-2 bg-muted/50 px-2 py-1 rounded-md border">
											<Checkbox
												id="breakfast-enabled"
												checked={field.state.value}
												onCheckedChange={(checked) =>
													field.handleChange(checked === true)
												}
												className="size-3.5"
											/>
											<Label
												htmlFor="breakfast-enabled"
												className="text-[10px] font-semibold cursor-pointer uppercase"
											>
												Active
											</Label>
										</div>
									)}
								</form.Field>
							</div>

							<form.Subscribe selector={(s) => s.values.breakfast_enabled}>
								{(enabled) => (
									<div
										className={cn(
											"grid gap-3 transition-all duration-200",
											enabled
												? "opacity-100 h-auto"
												: "opacity-40 pointer-events-none grayscale-[0.5]",
										)}
									>
										<div className="grid grid-cols-2 gap-3 bg-muted/20 p-3 rounded-lg border">
											<div className="space-y-1">
												<Label className="text-muted-foreground text-xs">
													Start Time
												</Label>
												<form.Field name="open_hour">
													{(field) => (
														<Input
															type="time"
															value={field.state.value}
															disabled
															className="bg-background/50 h-8 text-xs cursor-not-allowed"
															readOnly
														/>
													)}
												</form.Field>
											</div>

											<form.Field name="shift_boundaries.breakfast_end_hour">
												{(field) => (
													<div className="space-y-1">
														<Label htmlFor={field.name} className="text-xs">
															End Time
														</Label>
														<Input
															id={field.name}
															name={field.name}
															type="time"
															value={field.state.value ?? "12:00"}
															onBlur={field.handleBlur}
															onChange={(e) =>
																field.handleChange(e.target.value)
															}
															className="bg-background h-8 text-xs"
														/>
														{field.state.meta.errors.length > 0 && (
															<p className="text-[10px] text-destructive">
																{field.state.meta.errors.join(", ")}
															</p>
														)}
													</div>
												)}
											</form.Field>
										</div>

										<div className="bg-muted/20 p-3 rounded-lg border flex items-center justify-between gap-4">
											<div className="space-y-0.5">
												<Label className="text-[11px] font-bold uppercase text-muted-foreground">
													Slot Duration
												</Label>
												<p className="text-[10px] text-muted-foreground leading-none">
													Minutes per booking
												</p>
											</div>
											<form.Field name="period.breakfast">
												{(field) => (
													<NumberInput
														variant="int"
														min={1}
														max={240}
														value={field.state.value ?? 45}
														onChange={(v) => field.handleChange(v)}
														className="bg-background w-24 h-8 text-xs"
													/>
												)}
											</form.Field>
										</div>
									</div>
								)}
							</form.Subscribe>
						</section>

						<Separator className="opacity-50" />

						{/* ── Lunch Shift ──────────────────────────────────────── */}
						<section className="space-y-3">
							<div className="flex items-center gap-2">
								<div className="size-1.5 rounded-full bg-rose-500" />
								<h3 className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">
									Lunch Shift
								</h3>
							</div>

							<div className="grid grid-cols-2 gap-3 bg-muted/20 p-3 rounded-lg border">
								<form.Subscribe
									selector={(s) => [
										s.values.breakfast_enabled,
										s.values.shift_boundaries.breakfast_end_hour,
										s.values.open_hour,
									]}
								>
									{([enabled, breakEnd, openHour]) => {
										const targetStart = (enabled ? breakEnd : openHour) ?? "";
										return (
											<form.Field name="shift_boundaries.lunch_start_hour">
												{(field) => {
													// Sync value if different
													if (field.state.value !== targetStart) {
														setTimeout(
															() => field.handleChange(targetStart as string),
															0,
														);
													}
													return (
														<div className="space-y-1">
															<Label className="text-muted-foreground text-xs">
																Start Time
															</Label>
															<Input
																type="time"
																value={field.state.value}
																disabled
																className="bg-background/50 h-8 text-xs cursor-not-allowed"
																readOnly
															/>
															<p className="text-[10px] text-muted-foreground italic">
																{enabled ? "Matches Breakfast" : "Matches Open"}
															</p>
														</div>
													);
												}}
											</form.Field>
										);
									}}
								</form.Subscribe>

								<form.Field name="shift_boundaries.lunch_end_hour">
									{(field) => (
										<div className="space-y-1">
											<Label htmlFor={field.name} className="text-xs">
												End Time
											</Label>
											<Input
												id={field.name}
												name={field.name}
												type="time"
												value={field.state.value}
												onBlur={field.handleBlur}
												onChange={(e) => field.handleChange(e.target.value)}
												className="bg-background h-8 text-xs"
											/>
											{field.state.meta.errors.length > 0 && (
												<p className="text-[10px] text-destructive">
													{field.state.meta.errors.join(", ")}
												</p>
											)}
										</div>
									)}
								</form.Field>
							</div>

							<div className="bg-muted/20 p-3 rounded-lg border flex items-center justify-between gap-4">
								<div className="space-y-0.5">
									<Label className="text-[11px] font-bold uppercase text-muted-foreground">
										Slot Duration
									</Label>
									<p className="text-[10px] text-muted-foreground leading-none">
										Minutes per booking
									</p>
								</div>
								<form.Field name="period.lunch">
									{(field) => (
										<NumberInput
											variant="int"
											min={1}
											max={240}
											value={field.state.value}
											onChange={(v) => field.handleChange(v)}
											className="bg-background w-24 h-8 text-xs"
										/>
									)}
								</form.Field>
							</div>
						</section>

						<Separator className="opacity-50" />

						{/* ── Dinner Shift ─────────────────────────────────────── */}
						<section className="space-y-3">
							<div className="flex items-center gap-2">
								<div className="size-1.5 rounded-full bg-rose-500" />
								<h3 className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">
									Dinner Shift
								</h3>
							</div>

							<div className="grid grid-cols-2 gap-3 bg-muted/20 p-3 rounded-lg border">
								<form.Subscribe
									selector={(s) => s.values.shift_boundaries.lunch_end_hour}
								>
									{(lunchEnd) => (
										<form.Field name="shift_boundaries.dinner_start_hour">
											{(field) => {
												// Sync value if different
												if (field.state.value !== lunchEnd) {
													setTimeout(() => field.handleChange(lunchEnd), 0);
												}
												return (
													<div className="space-y-1">
														<Label className="text-muted-foreground text-xs">
															Start Time
														</Label>
														<Input
															type="time"
															value={field.state.value}
															disabled
															className="bg-background/50 h-8 text-xs cursor-not-allowed"
															readOnly
														/>
														<p className="text-[10px] text-muted-foreground italic">
															Matches Lunch
														</p>
													</div>
												);
											}}
										</form.Field>
									)}
								</form.Subscribe>

								<div className="space-y-1">
									<Label className="text-muted-foreground text-xs">
										End Time
									</Label>
									<form.Field name="close_hour">
										{(field) => (
											<Input
												type="time"
												value={field.state.value}
												disabled
												className="bg-background/50 h-8 text-xs cursor-not-allowed"
												readOnly
											/>
										)}
									</form.Field>
									<p className="text-[10px] text-muted-foreground italic">
										Matches Close Time
									</p>
								</div>
							</div>

							<div className="bg-muted/20 p-3 rounded-lg border flex items-center justify-between gap-4">
								<div className="space-y-0.5">
									<Label className="text-[11px] font-bold uppercase text-muted-foreground">
										Slot Duration
									</Label>
									<p className="text-[10px] text-muted-foreground leading-none">
										Minutes per booking
									</p>
								</div>
								<form.Field name="period.dinner">
									{(field) => (
										<NumberInput
											variant="int"
											min={1}
											max={240}
											value={field.state.value}
											onChange={(v) => field.handleChange(v)}
											className="bg-background w-24 h-8 text-xs"
										/>
									)}
								</form.Field>
							</div>
						</section>
					</form>
				</ScrollArea>

				<SheetFooter className="px-5 py-4 border-t bg-muted/10 shrink-0 h-[120px]">
					<form.Subscribe
						selector={(s) => [s.canSubmit, s.isSubmitting] as const}
					>
						{([canSubmit, isSubmitting]) => (
							<div className="flex flex-col gap-2 w-full">
								<Button
									type="submit"
									form="reservation-config-form"
									disabled={!canSubmit || isSubmitting}
									className="bg-rose-600 hover:bg-rose-700 text-white w-full h-9 text-xs font-semibold"
								>
									{isSubmitting ? "Saving..." : "Save Changes"}
								</Button>
								<Button
									type="button"
									variant="outline"
									onClick={() => setOpen(false)}
									disabled={isSubmitting}
									className="w-full h-9 text-xs"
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
