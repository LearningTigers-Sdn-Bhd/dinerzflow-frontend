import { BookOpen, LayoutPanelTop, Sparkles } from "lucide-react";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import type { RestaurantFormValues } from "@/server/api/restaurants/schema";
import { withForm } from "./form-context";

export const FeaturesSection = withForm({
	defaultValues: {} as RestaurantFormValues,
	render: function RenderFeatures({ form }) {
		return (
			<div className="space-y-6">
				<div className="grid gap-6">
					<div className="flex flex-row items-center justify-between rounded-lg border p-4 shadow-sm">
						<div className="space-y-0.5">
							<div className="flex items-center gap-2">
								<LayoutPanelTop className="size-4 text-primary" />
								<Label className="text-base font-semibold">
									Enable Table Reservation
								</Label>
							</div>
							<p className="text-sm text-muted-foreground">
								The feature to manage restaurants table planning and
								reservations.
							</p>
						</div>
						<form.Field name="restaurant_features_attributes" mode="array">
							{(field) => {
								const currentFeatures = field.state.value || [];
								const tableResFeature = currentFeatures.find(
									(f) => f.feature === "table_reservation" && !f._destroy,
								);
								const existingFeature = currentFeatures.find(
									(f) => f.feature === "table_reservation",
								);

								return (
									<Switch
										checked={!!tableResFeature}
										onCheckedChange={(checked) => {
											if (checked) {
												if (existingFeature?.id) {
													// If it already existed but was marked for destruction, restore it
													const updatedFeatures = currentFeatures.map((f) =>
														f.feature === "table_reservation"
															? { ...f, _destroy: false }
															: f,
													);
													field.handleChange(updatedFeatures);
												} else if (!existingFeature) {
													// If it's completely new, add it
													field.pushValue({
														feature: "table_reservation",
														_destroy: false,
													});
												}
											} else {
												if (existingFeature?.id) {
													// If it exists on backend, mark it for destruction
													const updatedFeatures = currentFeatures.map((f) =>
														f.feature === "table_reservation"
															? { ...f, _destroy: true }
															: f,
													);
													field.handleChange(updatedFeatures);
												} else {
													// If it's new and never saved, just remove it from array
													const index = currentFeatures.findIndex(
														(f) => f.feature === "table_reservation",
													);
													if (index > -1) {
														field.removeValue(index);
													}
												}
											}
										}}
									/>
								);
							}}
						</form.Field>
					</div>

					<div className="flex flex-row items-center justify-between rounded-lg border p-4 shadow-sm">
						<div className="space-y-0.5">
							<div className="flex items-center gap-2">
								<Sparkles className="size-4 text-primary" />
								<Label className="text-base font-semibold">
									Enable Surprise Mechanics
								</Label>
							</div>
							<p className="text-sm text-muted-foreground">
								The feature enables the restaurant to utilize collected
								customers to participate lucky draw.
							</p>
						</div>
						<form.Field name="restaurant_features_attributes" mode="array">
							{(field) => {
								const currentFeatures = field.state.value || [];
								const surpriseMechFeature = currentFeatures.find(
									(f) => f.feature === "surprise_mechanics" && !f._destroy,
								);
								const existingFeature = currentFeatures.find(
									(f) => f.feature === "surprise_mechanics",
								);

								return (
									<Switch
										checked={!!surpriseMechFeature}
										onCheckedChange={(checked) => {
											if (checked) {
												if (existingFeature?.id) {
													const updatedFeatures = currentFeatures.map((f) =>
														f.feature === "surprise_mechanics"
															? { ...f, _destroy: false }
															: f,
													);
													field.handleChange(updatedFeatures);
												} else if (!existingFeature) {
													field.pushValue({
														feature: "surprise_mechanics",
														_destroy: false,
													});
												}
											} else {
												if (existingFeature?.id) {
													const updatedFeatures = currentFeatures.map((f) =>
														f.feature === "surprise_mechanics"
															? { ...f, _destroy: true }
															: f,
													);
													field.handleChange(updatedFeatures);
												} else {
													const index = currentFeatures.findIndex(
														(f) => f.feature === "surprise_mechanics",
													);
													if (index > -1) {
														field.removeValue(index);
													}
												}
											}
										}}
									/>
								);
							}}
						</form.Field>
					</div>

					<div className="flex flex-row items-center justify-between rounded-lg border p-4 shadow-sm">
						<div className="space-y-0.5">
							<div className="flex items-center gap-2">
								<BookOpen className="size-4 text-primary" />
								<Label className="text-base font-semibold">
									Expose API Docs
								</Label>
							</div>
							<p className="text-sm text-muted-foreground">
								Allow public access to restaurant API documentation for vouchers
								and other services.
							</p>
						</div>
						<form.Field name="restaurant_features_attributes" mode="array">
							{(field) => {
								const currentFeatures = field.state.value || [];
								const exposeApiDocsFeature = currentFeatures.find(
									(f) => f.feature === "expose_api_docs" && !f._destroy,
								);
								const existingFeature = currentFeatures.find(
									(f) => f.feature === "expose_api_docs",
								);

								return (
									<Switch
										checked={!!exposeApiDocsFeature}
										onCheckedChange={(checked) => {
											if (checked) {
												if (existingFeature?.id) {
													const updatedFeatures = currentFeatures.map((f) =>
														f.feature === "expose_api_docs"
															? { ...f, _destroy: false }
															: f,
													);
													field.handleChange(updatedFeatures);
												} else if (!existingFeature) {
													field.pushValue({
														feature: "expose_api_docs",
														_destroy: false,
													});
												}
											} else {
												if (existingFeature?.id) {
													const updatedFeatures = currentFeatures.map((f) =>
														f.feature === "expose_api_docs"
															? { ...f, _destroy: true }
															: f,
													);
													field.handleChange(updatedFeatures);
												} else {
													const index = currentFeatures.findIndex(
														(f) => f.feature === "expose_api_docs",
													);
													if (index > -1) {
														field.removeValue(index);
													}
												}
											}
										}}
									/>
								);
							}}
						</form.Field>
					</div>
				</div>
			</div>
		);
	},
});
