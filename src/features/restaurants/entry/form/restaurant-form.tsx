import { Info, LayoutPanelTop, Plus, Tag } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import type { ModalContentProps } from "@/components/modal/modal-provider";
import { Button } from "@/components/ui/button";
import { DialogFooter } from "@/components/ui/dialog";
import {
	createRestaurant,
	createRestaurantFeature,
	disableRestaurantFeature,
	getRestaurantFeature,
	getRestaurantFeatures,
	updateRestaurant,
} from "@/server/api/restaurants";
import {
	DEFAULT_RESTAURANT_TIMEZONE,
	type Restaurant,
	type RestaurantFeatureName,
	type RestaurantFormValues,
	type RestaurantMutationOutput,
	restaurantFormSchema,
	restaurantMutationSchema,
} from "@/server/api/restaurants/schema";
import { FeaturesSection } from "./features-section";
import { useAppForm } from "./form-context";
import { FormLayout, type FormNavItem } from "./form-layout";
import { GeneralSection } from "./general-section";
import { LabelsSection } from "./labels-section";

interface RestaurantFormPayload {
	initialData?: Restaurant;
}

const FEATURE_NAMES: RestaurantFeatureName[] = [
	"table_reservation",
	"surprise_mechanics",
	"expose_api_docs",
	"pos_system_integration",
];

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
	const [initialFeatureStates, setInitialFeatureStates] = useState<
		Record<RestaurantFeatureName, boolean>
	>({
		table_reservation: false,
		surprise_mechanics: false,
		expose_api_docs: false,
		pos_system_integration: false,
	});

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
			features: {
				table_reservation: {
					enabled:
						payload.initialData?.features?.some(
							(f) => f.feature === "table_reservation",
						) ?? false,
				},
				surprise_mechanics: {
					enabled:
						payload.initialData?.features?.some(
							(f) => f.feature === "surprise_mechanics",
						) ?? false,
				},
				expose_api_docs: {
					enabled:
						payload.initialData?.features?.some(
							(f) => f.feature === "expose_api_docs",
						) ?? false,
				},
				pos_system_integration: {
					enabled:
						payload.initialData?.features?.some(
							(f) => f.feature === "pos_system_integration",
						) ?? false,
					config: {
						domain_name:
							(payload.initialData?.features?.find(
								(f) => f.feature === "pos_system_integration",
							)?.config?.domain_name as string | undefined) ?? "",
						brand_name:
							(payload.initialData?.features?.find(
								(f) => f.feature === "pos_system_integration",
							)?.config?.brand_name as
								| "eats365"
								| "ai-order-pos"
								| "xilnex"
								| undefined) ?? "",
					},
				},
			},
		} as RestaurantFormValues,
		validators: {
			onChange: ({ value }) => {
				const result = restaurantFormSchema.safeParse(value);
				if (result.success) return undefined;

				const fields: Record<string, string[]> = {};
				for (const issue of result.error.issues) {
					const path = issue.path.join(".");
					if (!path) continue;
					fields[path] = [...(fields[path] ?? []), issue.message];
				}

				return {
					form: undefined,
					fields,
				};
			},
		},
		onSubmit: async ({ value }) => {
			try {
				const validatedValue = restaurantFormSchema.parse(value);
				const restaurantValues = restaurantMutationSchema.parse(
					validatedValue,
				) as RestaurantMutationOutput;

				const result = payload.initialData
					? await updateRestaurant({
							id: payload.initialData.public_id,
							values: restaurantValues,
						})
					: await createRestaurant(restaurantValues);

				const restaurantId = result.data.public_id;
				const currentPosConfig = {
					domain_name:
						validatedValue.features.pos_system_integration.config.domain_name.trim(),
					brand_name:
						validatedValue.features.pos_system_integration.config.brand_name,
				};
				const initialPosConfig = payload.initialData?.features?.find(
					(feature) => feature.feature === "pos_system_integration",
				)?.config;
				const posConfigChanged =
					String(initialPosConfig?.domain_name ?? "") !==
						currentPosConfig.domain_name ||
					String(initialPosConfig?.brand_name ?? "") !==
						currentPosConfig.brand_name;

				for (const feature of FEATURE_NAMES) {
					const wasEnabled = initialFeatureStates[feature];
					const enabled = validatedValue.features[feature].enabled;

					if (enabled && !wasEnabled) {
						try {
							await createRestaurantFeature({
								restaurantId,
								feature,
								...(feature === "pos_system_integration"
									? { config: currentPosConfig }
									: {}),
							});
						} catch (error) {
							throw new Error(
								`Failed to enable ${feature}: ${getErrorMessage(error)}`,
							);
						}
						continue;
					}

					if (!enabled && wasEnabled) {
						try {
							await disableRestaurantFeature({
								restaurantId,
								feature,
							});
						} catch (error) {
							throw new Error(
								`Failed to disable ${feature}: ${getErrorMessage(error)}`,
							);
						}
						continue;
					}

					if (
						feature === "pos_system_integration" &&
						enabled &&
						wasEnabled &&
						posConfigChanged
					) {
						try {
							await createRestaurantFeature({
								restaurantId,
								feature,
								config: currentPosConfig,
							});
						} catch (error) {
							throw new Error(
								`Failed to update ${feature} config: ${getErrorMessage(error)}`,
							);
						}
					}
				}

				toast.success(
					payload.initialData
						? "Restaurant updated successfully"
						: "Restaurant created successfully",
				);
				close();
			} catch (error) {
				console.error("Restaurant submit error:", error);
				toast.error(getErrorMessage(error));
			}
		},
	});

	useEffect(() => {
		if (!payload.initialData) return;
		const restaurantId = payload.initialData.public_id;

		let cancelled = false;

		void (async () => {
			try {
				const featureStates = await getRestaurantFeatures(restaurantId);
				if (cancelled) return;

				const nextInitialState: Record<RestaurantFeatureName, boolean> = {
					table_reservation: false,
					surprise_mechanics: false,
					expose_api_docs: false,
					pos_system_integration: false,
				};

				for (const feature of featureStates.data) {
					nextInitialState[feature.feature] = feature.enabled;
					form.setFieldValue(
						`features.${feature.feature}.enabled`,
						feature.enabled,
					);
				}

				setInitialFeatureStates(nextInitialState);

				const response = await getRestaurantFeature({
					restaurantId,
					feature: "pos_system_integration",
				});

				if (cancelled) return;

				form.setFieldValue(
					"features.pos_system_integration.enabled",
					response.data.enabled,
				);

				const config = response.data.config;
				if (config) {
					form.setFieldValue(
						"features.pos_system_integration.config.domain_name",
						String(config.domain_name ?? ""),
					);
					form.setFieldValue(
						"features.pos_system_integration.config.brand_name",
						(config.brand_name as "eats365" | "ai-order-pos" | "xilnex" | "") ??
							"",
					);
				}
			} catch (error) {
				console.error("Failed to load POS feature state:", error);
			}
		})();

		return () => {
			cancelled = true;
		};
	}, [form, payload.initialData]);

	function getErrorMessage(error: unknown) {
		if (error instanceof Error && error.message) return error.message;
		if (
			typeof error === "object" &&
			error !== null &&
			"message" in error &&
			typeof error.message === "string"
		) {
			return error.message;
		}

		return "Failed to save restaurant";
	}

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
