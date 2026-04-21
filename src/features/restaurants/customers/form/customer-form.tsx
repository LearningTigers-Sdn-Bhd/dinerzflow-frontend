import { useSuspenseQuery } from "@tanstack/react-query";
import { useParams } from "@tanstack/react-router";
import { Info, Tag } from "lucide-react";
import { useState } from "react";
import type { ModalContentProps } from "@/components/modal/modal-provider";
import { Button } from "@/components/ui/button";
import { DialogFooter } from "@/components/ui/dialog";
import {
	type Customer,
	type CustomerFormOutput,
	type CustomerFormValues,
	customerFormSchema,
} from "@/server/api/customers/schema";
import { restaurantQueryOptions } from "@/server/api/restaurants";
import { useAppForm } from "./form-context";
import { FormLayout, type FormNavItem } from "./form-layout";
import { GeneralSection } from "./general-section";
import { LabelsSection } from "./labels-section";

interface CustomerFormPayload {
	initialData?: Customer;
	onSubmit: (values: CustomerFormOutput) => void | Promise<void>;
}

const navItems: FormNavItem[] = [
	{ id: "general", title: "General Details", icon: Info },
	{ id: "labels", title: "Additional Information", icon: Tag },
];

export function CustomerForm({
	payload,
	close,
}: ModalContentProps<CustomerFormPayload>) {
	const { publicId } = useParams({ strict: false });
	const [activeTab, setActiveTab] = useState("general");

	const { data: restaurantData } = useSuspenseQuery(
		restaurantQueryOptions(publicId as string),
	);
	const availableLabels = restaurantData.data.custom_labels ?? [];

	const form = useAppForm({
		defaultValues: {
			name: payload.initialData?.name ?? "",
			email: payload.initialData?.email ?? "",
			phone: payload.initialData?.phone ?? "",
			gender: payload.initialData?.gender ?? null,
			age: payload.initialData?.age ?? undefined,
			birth_date: payload.initialData?.birth_date ?? "",
			customer_labels_attributes: availableLabels.map((al) => {
				const existing = payload.initialData?.labels?.find(
					(l) => l.custom_label_id === al.id,
				);
				return {
					id: existing?.id,
					custom_label_id: al.id,
					value: existing?.value ?? "",
					_destroy: false,
					_key: `label-${al.id}`,
				};
			}),
		} as CustomerFormValues,
		validators: {
			onChange: ({ value }) => {
				const result = customerFormSchema.safeParse(value);
				if (result.success) return undefined;
				return {
					form: undefined,
					fields: result.error.flatten().fieldErrors,
				};
			},
		},
		onSubmit: async ({ value }) => {
			const validatedValue = customerFormSchema.parse(value);
			await payload.onSubmit(validatedValue);
		},
	});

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
				>
					{activeTab === "general" && <GeneralSection form={form} />}
					{activeTab === "labels" && <LabelsSection form={form} />}
				</FormLayout>
			</div>

			{/* Sticky Footer */}
			<DialogFooter className="flex shrink-0 items-center justify-between border-t bg-muted/30 p-4">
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
										: "Create Customer"}
							</Button>
						)}
					</form.Subscribe>
				</div>
			</DialogFooter>
		</form>
	);
}
