import { Hash, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import type { RestaurantFormValues } from "@/server/api/restaurants/schema";
import { withForm } from "./form-context";

export const LabelsSection = withForm({
	defaultValues: {} as RestaurantFormValues,
	render: function RenderLabels({ form }) {
		// Simple client-side slugify for the preview
		const previewSlug = (text: string) =>
			text
				.toLowerCase()
				.replace(/[^\w ]+/g, "")
				.replace(/ +/g, "-");

		return (
			<div className="space-y-6">
				<div className="space-y-3">
					<form.Field name="custom_labels_attributes" mode="array">
						{(field) => (
							<div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
								{field.state.value?.map((_, i) => (
									<form.Field
										key={field.state.value?.[i]?._key}
										name={`custom_labels_attributes[${i}]`}
									>
										{(subField) => {
											if (subField.state.value?._destroy) return null;

											const labelValue = subField.state.value?.label ?? "";

											return (
												<div className="group fade-in slide-in-from-top-2 relative flex animate-in flex-col gap-3 rounded-xl border bg-card/50 p-4 transition-all duration-300 hover:border-primary/30 hover:bg-card hover:shadow-primary/5 hover:shadow-xl">
													<div className="flex items-center justify-between">
														<div className="flex items-center gap-2">
															<div className="flex size-6 items-center justify-center rounded-md bg-primary/10 text-primary">
																<Hash className="size-3.5" />
															</div>
															<Label className="font-bold text-[11px] text-muted-foreground/80 uppercase tracking-widest">
																Label {i + 1}
															</Label>
														</div>

														<Button
															type="button"
															variant="ghost"
															size="icon"
															className="size-7 text-muted-foreground/50 opacity-0 transition-opacity hover:bg-destructive/10 hover:text-destructive group-hover:opacity-100"
															onClick={() => {
																if (subField.state.value?.id) {
																	subField.handleChange({
																		...subField.state.value,
																		_destroy: true,
																	});
																} else {
																	field.removeValue(i);
																}
															}}
														>
															<Trash2 className="size-4" />
														</Button>
													</div>

													<div className="space-y-1.5">
														<Input
															value={labelValue}
															onChange={(e) => {
																if (subField.state.value) {
																	subField.handleChange({
																		...subField.state.value,
																		label: e.target.value,
																	});
																}
															}}
															placeholder="e.g. VIP Member"
															className={cn(
																"h-9 border-muted-foreground/20 font-medium shadow-none focus-visible:ring-primary/30",
																subField.state.meta.errors &&
																	"border-destructive focus-visible:ring-destructive",
															)}
														/>

														<div className="flex items-center justify-between px-0.5">
															<p className="max-w-[80%] truncate font-mono text-[10px] text-muted-foreground/60 italic">
																{labelValue
																	? `payload: ${previewSlug(labelValue)}`
																	: "waiting for input..."}
															</p>
															{subField.state.meta.errors && (
																<span className="animate-pulse font-bold text-[10px] text-destructive">
																	Error
																</span>
															)}
														</div>
													</div>

													{subField.state.meta.errors ? (
														<p className="px-0.5 font-medium text-[10px] text-destructive leading-tight">
															{subField.state.meta.errors.join(", ")}
														</p>
													) : null}
												</div>
											);
										}}
									</form.Field>
								))}

								{(field.state.value?.filter((v) => !v._destroy).length ?? 0) ===
									0 && (
									<div className="col-span-full flex flex-col items-center justify-center rounded-2xl border-2 border-muted/40 border-dashed bg-muted/5 py-20 text-center transition-colors hover:bg-muted/10">
										<div className="mb-4 rounded-full bg-muted/20 p-4">
											<Hash className="size-8 text-muted-foreground/40" />
										</div>
										<h4 className="font-semibold text-muted-foreground text-sm">
											No custom labels
										</h4>
										<p className="mt-1 max-w-[200px] text-muted-foreground/60 text-xs">
											Click the "Add Label" button above to start categorizing
											your customers.
										</p>
									</div>
								)}
							</div>
						)}
					</form.Field>
				</div>
			</div>
		);
	},
});
