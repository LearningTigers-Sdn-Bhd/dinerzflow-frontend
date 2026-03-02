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
												<div className="group relative flex flex-col gap-3 rounded-xl border bg-card/50 p-4 transition-all hover:bg-card hover:shadow-xl hover:shadow-primary/5 hover:border-primary/30 animate-in fade-in slide-in-from-top-2 duration-300">
													<div className="flex items-center justify-between">
														<div className="flex items-center gap-2">
															<div className="flex size-6 items-center justify-center rounded-md bg-primary/10 text-primary">
																<Hash className="size-3.5" />
															</div>
															<Label className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground/80">
																Label {i + 1}
															</Label>
														</div>

														<Button
															type="button"
															variant="ghost"
															size="icon"
															className="size-7 text-muted-foreground/50 opacity-0 transition-opacity group-hover:opacity-100 hover:bg-destructive/10 hover:text-destructive"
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
																"h-9 font-medium shadow-none border-muted-foreground/20 focus-visible:ring-primary/30",
																subField.state.meta.errors &&
																	"border-destructive focus-visible:ring-destructive",
															)}
														/>

														<div className="flex items-center justify-between px-0.5">
															<p className="text-[10px] font-mono text-muted-foreground/60 italic truncate max-w-[80%]">
																{labelValue
																	? `payload: ${previewSlug(labelValue)}`
																	: "waiting for input..."}
															</p>
															{subField.state.meta.errors && (
																<span className="text-[10px] font-bold text-destructive animate-pulse">
																	Error
																</span>
															)}
														</div>
													</div>

													{subField.state.meta.errors ? (
														<p className="text-[10px] text-destructive font-medium px-0.5 leading-tight">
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
									<div className="col-span-full flex flex-col items-center justify-center py-20 text-center border-2 border-dashed rounded-2xl border-muted/40 bg-muted/5 transition-colors hover:bg-muted/10">
										<div className="rounded-full bg-muted/20 p-4 mb-4">
											<Hash className="size-8 text-muted-foreground/40" />
										</div>
										<h4 className="text-sm font-semibold text-muted-foreground">
											No custom labels
										</h4>
										<p className="text-xs text-muted-foreground/60 max-w-[200px] mt-1">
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
