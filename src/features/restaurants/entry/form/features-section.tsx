import type { LucideIcon } from "lucide-react";
import {
	ChevronDown,
	LayoutPanelTop,
	PlugZap,
	Sparkles,
	Store,
} from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent } from "@/components/ui/collapsible";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuRadioGroup,
	DropdownMenuRadioItem,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import type { RestaurantFormValues } from "@/server/api/restaurants/schema";
import { withForm } from "./form-context";

const POS_BRAND_OPTIONS = [
	{ label: "Eats365", value: "eats365" },
	{ label: "AI Order Pos", value: "ai-order-pos" },
	{ label: "Xilnex", value: "xilnex" },
] as const;

type FeatureCardProps = {
	title: string;
	description: string;
	icon: LucideIcon;
	checked: boolean;
	onCheckedChange: (checked: boolean) => void;
	children?: ReactNode;
};

function FeatureCard({
	title,
	description,
	icon: Icon,
	checked,
	onCheckedChange,
	children,
}: FeatureCardProps) {
	return (
		<Collapsible open={checked} className="rounded-lg border shadow-sm">
			<div className="flex flex-row items-center justify-between p-4">
				<div className="space-y-0.5">
					<div className="flex items-center gap-2">
						<Icon className="size-4 text-primary" />
						<Label className="font-semibold text-base">{title}</Label>
					</div>
					<p className="text-muted-foreground text-sm">{description}</p>
				</div>
				<Switch checked={checked} onCheckedChange={onCheckedChange} />
			</div>
			{children ? (
				<CollapsibleContent>
					<div className="space-y-4 border-t px-4 py-4">{children}</div>
				</CollapsibleContent>
			) : null}
		</Collapsible>
	);
}

function PercentageInput({
	id,
	label,
	value,
	onChange,
	errors,
}: {
	id: string;
	label: string;
	value: number;
	onChange: (value: number) => void;
	errors: unknown[];
}) {
	return (
		<div className="space-y-1">
			<Label htmlFor={id}>{label}</Label>
			<Input
				id={id}
				type="number"
				min={0}
				max={100}
				step="0.01"
				value={value}
				onChange={(e) => onChange(Number(e.target.value))}
			/>
			{errors.length ? (
				<p className="text-destructive text-xs">{errors.join(", ")}</p>
			) : null}
		</div>
	);
}

function getPosBrandLabel(value: string) {
	return (
		POS_BRAND_OPTIONS.find((option) => option.value === value)?.label ||
		"Select brand"
	);
}

export const FeaturesSection = withForm({
	defaultValues: {} as RestaurantFormValues,
	render: function RenderFeatures({ form }) {
		return (
			<div className="space-y-6">
				<div className="grid gap-6">
					<form.Field name="features.table_reservation.enabled">
						{(field) => (
							<FeatureCard
								title="Enable Table Reservation"
								description="The feature to manage restaurants table planning and reservations."
								icon={LayoutPanelTop}
								checked={field.state.value ?? false}
								onCheckedChange={field.handleChange}
							/>
						)}
					</form.Field>

					<form.Field name="features.surprise_mechanics.enabled">
						{(field) => (
							<FeatureCard
								title="Enable Surprise Mechanics"
								description="The feature enables the restaurant to utilize collected customers to participate lucky draw."
								icon={Sparkles}
								checked={field.state.value ?? false}
								onCheckedChange={field.handleChange}
							/>
						)}
					</form.Field>

					<form.Field name="features.pos_system_integration.enabled">
						{(enabledField) => (
							<form.Field name="features.pos_system_integration.config.domain_name">
								{(domainField) => (
									<form.Field name="features.pos_system_integration.config.brand_name">
										{(brandField) => (
											<FeatureCard
												title="Enable POS System Integration"
												description="Enable POS brand configuration for this restaurant."
												icon={PlugZap}
												checked={enabledField.state.value ?? false}
												onCheckedChange={enabledField.handleChange}
											>
												<div className="grid gap-4 md:grid-cols-2">
													<div className="space-y-1">
														<Label htmlFor={domainField.name}>
															Domain Name
														</Label>
														<Input
															id={domainField.name}
															name={domainField.name}
															value={domainField.state.value}
															onBlur={domainField.handleBlur}
															onChange={(e) =>
																domainField.handleChange(e.target.value)
															}
															placeholder="pos.example.com"
														/>
														{domainField.state.meta.errors?.length ? (
															<p className="text-destructive text-xs">
																{domainField.state.meta.errors.join(", ")}
															</p>
														) : null}
													</div>

													<div className="space-y-1">
														<Label htmlFor={brandField.name}>POS Brand</Label>
														<DropdownMenu>
															<DropdownMenuTrigger
																render={
																	<Button
																		id={brandField.name}
																		variant="outline"
																		className="w-full justify-between font-normal"
																	>
																		{getPosBrandLabel(
																			brandField.state.value ?? "",
																		)}
																		<ChevronDown className="ml-2 size-4 opacity-50" />
																	</Button>
																}
															/>
															<DropdownMenuContent className="min-w-[var(--anchor-width)]">
																<DropdownMenuRadioGroup
																	value={brandField.state.value ?? ""}
																	onValueChange={(value) =>
																		brandField.handleChange(
																			value as
																				| "eats365"
																				| "ai-order-pos"
																				| "xilnex",
																		)
																	}
																>
																	{POS_BRAND_OPTIONS.map((option) => (
																		<DropdownMenuRadioItem
																			key={option.value}
																			value={option.value}
																		>
																			{option.label}
																		</DropdownMenuRadioItem>
																	))}
																</DropdownMenuRadioGroup>
															</DropdownMenuContent>
														</DropdownMenu>
														{brandField.state.meta.errors?.length ? (
															<p className="text-destructive text-xs">
																{brandField.state.meta.errors.join(", ")}
															</p>
														) : null}
													</div>
												</div>
											</FeatureCard>
										)}
									</form.Field>
								)}
							</form.Field>
						)}
					</form.Field>

					<form.Field name="features.native_pos.enabled">
						{(enabledField) => (
							<FeatureCard
								title="Enable DinerzFlow POS"
								description="Take orders and payments, run the kitchen screen and close shifts inside DinerzFlow."
								icon={Store}
								checked={enabledField.state.value ?? false}
								onCheckedChange={enabledField.handleChange}
							>
								<div className="grid gap-4 md:grid-cols-2">
									<form.Field name="features.native_pos.config.service_charge_rate">
										{(field) => (
											<PercentageInput
												id={field.name}
												label="Service charge (%), dine-in only"
												value={field.state.value ?? 0}
												onChange={field.handleChange}
												errors={field.state.meta.errors}
											/>
										)}
									</form.Field>
									<form.Field name="features.native_pos.config.tax_rate">
										{(field) => (
											<PercentageInput
												id={field.name}
												label="Service tax / SST (%)"
												value={field.state.value ?? 0}
												onChange={field.handleChange}
												errors={field.state.meta.errors}
											/>
										)}
									</form.Field>
								</div>
								<form.Field name="features.native_pos.config.cash_rounding">
									{(field) => (
										<div className="flex items-center gap-3">
											<Switch
												id={field.name}
												checked={field.state.value ?? true}
												onCheckedChange={field.handleChange}
											/>
											<Label htmlFor={field.name}>
												Round cash to the nearest 5 sen
											</Label>
										</div>
									)}
								</form.Field>
								<form.Field name="features.native_pos.config.qr_ordering">
									{(field) => (
										<div className="flex items-center gap-3">
											<Switch
												id={field.name}
												checked={field.state.value ?? false}
												onCheckedChange={field.handleChange}
											/>
											<Label htmlFor={field.name}>
												Let diners order from a QR code on the table
											</Label>
										</div>
									)}
								</form.Field>
								<form.Field name="features.native_pos.config.qr_auto_accept">
									{(field) => (
										<div className="flex items-center gap-3">
											<Switch
												id={field.name}
												checked={field.state.value ?? false}
												onCheckedChange={field.handleChange}
											/>
											<Label htmlFor={field.name}>
												Send QR orders to the kitchen without a staff check
											</Label>
										</div>
									)}
								</form.Field>
								<form.Field name="features.native_pos.config.qr_pay_first">
									{(field) => (
										<div className="flex items-center gap-3">
											<Switch
												id={field.name}
												checked={field.state.value ?? false}
												onCheckedChange={field.handleChange}
											/>
											<Label htmlFor={field.name}>
												Hold QR orders until they are paid at the counter
											</Label>
										</div>
									)}
								</form.Field>
							</FeatureCard>
						)}
					</form.Field>
				</div>
			</div>
		);
	},
});
