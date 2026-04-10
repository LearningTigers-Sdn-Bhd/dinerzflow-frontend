import { Info, LayoutPanelTop, Plus, Tag } from "lucide-react";
import { useState } from "react";
import type { ModalContentProps } from "@/components/modal/modal-provider";
import { Button } from "@/components/ui/button";
import { DialogFooter } from "@/components/ui/dialog";
import {
	DEFAULT_RESTAURANT_TIMEZONE,
	type Restaurant,
	type RestaurantFormOutput,
	type RestaurantFormValues,
	restaurantFormSchema,
} from "@/server/api/restaurants/schema";
import { FeaturesSection } from "./features-section";
import { useAppForm } from "./form-context";
import { FormLayout, type FormNavItem } from "./form-layout";
import { GeneralSection } from "./general-section";
import { LabelsSection } from "./labels-section";

interface RestaurantFormPayload {
	initialData?: Restaurant;
	onSubmit: (values: RestaurantFormOutput) => void | Promise<void>;
}

const navItems: FormNavItem[] = [
	{ id: "general", title: "General Details", icon: Info },
	{ id: "labels", title: "Custom Labels", icon: Tag },
	{ id: "features", title: "Additional Features", icon: LayoutPanelTop },
];

export function RestaurantForm({
	payload,
	close,
}: ModalContentProps<RestaurantFormPayload>) {
	const [activeTab, setActiveTab] = useState("general");

	const form = useAppForm({
		defaultValues: {
			name: payload.initialData?.name ?? "",
			slug: payload.initialData?.slug ?? "",
			description: payload.initialData?.description ?? "",
			timezone: payload.initialData?.timezone ?? DEFAULT_RESTAURANT_TIMEZONE,
			active_status: payload.initialData?.active_status ?? true,
			custom_labels_attributes:
				payload.initialData?.custom_labels?.map((cl) => ({
					id: cl.id,
					label: cl.label,
					_destroy: false,
					_key: `existing-${cl.id}`,
				})) ?? [],
			restaurant_features_attributes:
				payload.initialData?.features?.map((f) => ({
					id: f.id,
					feature: f.feature,
					_destroy: false,
				})) ?? [],
		} as RestaurantFormValues,
		validators: {
			onChange: ({ value }) => {
				const result = restaurantFormSchema.safeParse(value);
				if (result.success) return undefined;
				return {
					form: undefined,
					fields: result.error.flatten().fieldErrors,
				};
			},
		},
		onSubmit: async ({ value }) => {
			const validatedValue = restaurantFormSchema.parse(value);
			await payload.onSubmit(validatedValue);
		},
	});

	const headerActions =
		activeTab === "labels" ? (
			<form.Field name="custom_labels_attributes">
				{(field) => (
					<Button
						type="button"
						variant="outline"
						size="sm"
						disabled={
							(field.state.value?.filter((v) => !v._destroy).length ?? 0) >= 10
						}
						onClick={() => {
							field.pushValue({
								label: "",
								_destroy: false,
								_key: `new-${Date.now()}`,
							});
						}}
					>
						<Plus className="mr-2 h-4 w-4" />
						Add Label
					</Button>
				)}
			</form.Field>
		) : undefined;

	return (
		<form
			action={form.handleSubmit}
			className="flex h-full flex-col overflow-hidden bg-background"
		>
			<div className="flex-1 overflow-hidden">
				<FormLayout
					items={navItems}
					activeId={activeTab}
					onActiveIdChange={setActiveTab}
					headerActions={headerActions}
				>
					{activeTab === "general" && (
						<GeneralSection form={form} isEdit={!!payload.initialData} />
					)}
					{activeTab === "labels" && <LabelsSection form={form} />}
					{activeTab === "features" && <FeaturesSection form={form} />}
				</FormLayout>
			</div>

			{/* Sticky Footer */}
			<DialogFooter className="flex shrink-0 items-center justify-between border-t bg-muted/30">
				<p className="hidden font-medium text-muted-foreground text-xs md:block">
					All changes are saved only when you click the update button.
				</p>
				<div className="flex w-full items-center justify-end gap-3 md:w-auto">
					<Button type="button" variant="outline" onClick={close}>
						Cancel
					</Button>
					<form.Subscribe
						selector={(state) => [state.canSubmit, state.isSubmitting]}
					>
						{([canSubmit, isSubmitting]) => (
							<Button
								type="submit"
								disabled={!canSubmit || isSubmitting}
								className="min-w-[140px] font-semibold"
							>
								{isSubmitting
									? "Saving..."
									: payload.initialData
										? "Save Changes"
										: "Create Restaurant"}
							</Button>
						)}
					</form.Subscribe>
				</div>
			</DialogFooter>
		</form>
	);
}
