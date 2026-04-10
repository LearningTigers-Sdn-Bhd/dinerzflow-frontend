import { useSuspenseQuery } from "@tanstack/react-query";
import { useParams } from "@tanstack/react-router";
import { Hash } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { CustomerFormValues } from "@/server/api/customers/schema";
import { restaurantQueryOptions } from "@/server/api/restaurants";
import { withForm } from "./form-context";

export const LabelsSection = withForm({
	defaultValues: {} as CustomerFormValues,
	render: function RenderLabels({ form }) {
		const { publicId } = useParams({ strict: false });
		const { data: restaurantData } = useSuspenseQuery(
			restaurantQueryOptions(publicId as string),
		);
		const availableLabels = restaurantData.data.custom_labels ?? [];

		return (
			<div className="space-y-6">
				<div className="space-y-3">
					<form.Field name="customer_labels_attributes" mode="array">
						{(field) => (
							<div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
								{field.state.value?.map((val, i) => {
									const al = availableLabels.find(
										(l) => l.id === val.custom_label_id,
									);
									if (!al) return null;

									return (
										<form.Field
											key={val._key}
											name={`customer_labels_attributes[${i}]`}
										>
											{(subField) => {
												// We don't render if it's somehow marked for destruction,
												// though in this mode we don't expect it.
												if (subField.state.value?._destroy) return null;

												return (
													<div className="group fade-in slide-in-from-top-2 relative flex animate-in flex-col gap-3 rounded-xl border bg-card/50 p-4 transition-all duration-300 hover:border-primary/30 hover:bg-card hover:shadow-primary/5 hover:shadow-xl">
														<div className="flex items-center justify-between">
															<div className="flex flex-col gap-0.5">
																<div className="flex items-center gap-2">
																	<div className="flex size-5 items-center justify-center rounded-md bg-primary/10 text-primary">
																		<Hash className="size-3" />
																	</div>
																	<Label className="max-w-[150px] truncate font-semibold text-sm">
																		{al.label}
																	</Label>
																</div>
																<p className="px-7 font-mono text-[10px] text-muted-foreground/60 italic">
																	{al.payload}
																</p>
															</div>
														</div>

														<div className="space-y-1.5">
															<Label className="px-0.5 text-[10px] text-muted-foreground">
																Value
															</Label>
															<Input
																value={subField.state.value?.value ?? ""}
																onChange={(e) => {
																	if (subField.state.value) {
																		subField.handleChange({
																			...subField.state.value,
																			value: e.target.value,
																		});
																	}
																}}
																placeholder={`Enter ${al.label}...`}
																className="h-9 border-muted-foreground/20 shadow-none focus-visible:ring-primary/30"
															/>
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
									);
								})}

								{availableLabels.length === 0 && (
									<div className="col-span-full flex flex-col items-center justify-center rounded-2xl border-2 border-muted/40 border-dashed bg-muted/5 py-10 text-center">
										<Hash className="mb-2 size-8 text-muted-foreground/40" />
										<h4 className="font-semibold text-muted-foreground text-sm">
											No additional fields defined
										</h4>
										<p className="mt-1 max-w-[250px] text-muted-foreground/60 text-xs">
											Custom labels can be added in the restaurant settings to
											track more customer data.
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
