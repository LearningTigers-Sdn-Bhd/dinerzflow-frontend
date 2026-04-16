import { useForm } from "@tanstack/react-form";
import { useRef } from "react";
import { toast } from "sonner";
import { useImageUpload } from "@/components/image-handler";
import { NewImageUploadInput } from "@/components/image-handler/new-image-upload-input";
import type { ModalContentProps } from "@/components/modal/modal-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
	type RestaurantRecommendation,
	type RestaurantRecommendationFormOutput,
	restaurantRecommendationFormSchema,
} from "@/server/api/restaurant-recommendations/schema";
import { resolveMediaUrl } from "./lib/resolve-media-url";

function getGeneratedRecommendationName(
	mediaType: "image" | "pdf",
	timestamp: string,
) {
	const label = mediaType === "image" ? "Image" : "File";
	return `${label} - ${timestamp}`;
}

interface RecommendationFormPayload {
	initialData?: RestaurantRecommendation;
	onSubmit: (
		values: RestaurantRecommendationFormOutput,
	) => void | Promise<void>;
}

const mediaTypeLabels: Record<"image" | "pdf", string> = {
	image: "Image",
	pdf: "PDF Document",
};

export function RecommendationForm({
	payload,
	close,
}: ModalContentProps<RecommendationFormPayload>) {
	const { upload } = useImageUpload();
	const currentPdfUrl = resolveMediaUrl(payload.initialData?.document_url);
	const generatedTimestampRef = useRef(Date.now().toString());
	const generatedTimestamp = generatedTimestampRef.current;
	const defaultImageName = getGeneratedRecommendationName(
		"image",
		generatedTimestamp,
	);
	const defaultPdfName = getGeneratedRecommendationName(
		"pdf",
		generatedTimestamp,
	);

	const form = useForm({
		defaultValues: {
			name: payload.initialData?.name ?? defaultImageName,
			media_type: payload.initialData?.media_type ?? "image",
			message: payload.initialData?.message ?? "",
			image: (payload.initialData?.image_url as string | File | null) ?? "",
			document: null as File | null,
		},
		onSubmit: async ({ value }) => {
			try {
				let finalToken: string | undefined;

				if (value.media_type === "image") {
					if (value.image instanceof File) {
						const { token } = await upload(value.image, {
							folder: "recommendations",
							slug: "recommendation",
						});
						finalToken = token;
					} else if (value.image === null) {
						finalToken = "";
					}
				}

				const validatedValue = restaurantRecommendationFormSchema.parse({
					...value,
					image_token: finalToken,
				});

				await payload.onSubmit(validatedValue);
				close();
			} catch (error) {
				console.error("Recommendation submit error:", error);
				toast.error("Failed to save recommendation");
			}
		},
	});

	return (
		<form
			onSubmit={(e) => {
				e.preventDefault();
				e.stopPropagation();
				form.handleSubmit();
			}}
			className="space-y-4"
		>
			<form.Field name="media_type">
				{(field) => (
					<div className="space-y-1">
						<Label htmlFor={field.name}>Media Type</Label>
						<Select
							value={field.state.value}
							onValueChange={(value: "image" | "pdf" | null) => {
								if (!value) return;

								field.handleChange(value);

								if (payload.initialData) return;

								const currentName = (form.getFieldValue("name") ?? "").trim();
								if (
									!currentName ||
									currentName === defaultImageName ||
									currentName === defaultPdfName
								) {
									form.setFieldValue(
										"name",
										getGeneratedRecommendationName(value, generatedTimestamp),
									);
								}
							}}
							disabled={!!payload.initialData}
						>
							<SelectTrigger id={field.name} className="w-full">
								<SelectValue placeholder="Select type">
									{field.state.value
										? mediaTypeLabels[field.state.value]
										: "Select type"}
								</SelectValue>
							</SelectTrigger>
							<SelectContent>
								<SelectItem value="image">Image</SelectItem>
								<SelectItem value="pdf">PDF Document</SelectItem>
							</SelectContent>
						</Select>
					</div>
				)}
			</form.Field>

			<form.Subscribe selector={(state) => state.values.media_type}>
				{(mediaType) => (
					<>
						{mediaType === "image" ? (
							<form.Field name="image">
								{(field) => (
									<div className="space-y-1">
										<Label>Image</Label>
										<NewImageUploadInput
											value={
												(field.state.value as string | File | undefined) ??
												undefined
											}
											onChange={(file) =>
												field.handleChange(file as string | File)
											}
											loading={form.state.isSubmitting}
										/>
									</div>
								)}
							</form.Field>
						) : (
							<form.Field name="document">
								{(field) => (
									<div className="space-y-1">
										<Label>PDF Document</Label>
										{currentPdfUrl && !field.state.value && (
											<div className="mb-2 text-muted-foreground text-sm">
												Current PDF:{" "}
												<a
													href={currentPdfUrl}
													target="_blank"
													rel="noreferrer"
													className="text-primary hover:underline"
												>
													View File
												</a>
											</div>
										)}
										<Input
											type="file"
											accept="application/pdf"
											onChange={(e) => {
												const file = e.target.files?.[0];
												if (file) field.handleChange(file);
											}}
										/>
									</div>
								)}
							</form.Field>
						)}
					</>
				)}
			</form.Subscribe>

			<form.Field name="name">
				{(field) => (
					<div className="space-y-1">
						<Label htmlFor={field.name}>Name</Label>
						<Input
							id={field.name}
							value={field.state.value}
							onBlur={field.handleBlur}
							onChange={(e) => field.handleChange(e.target.value)}
							placeholder="e.g. Menu Recommendation"
						/>
					</div>
				)}
			</form.Field>

			<form.Field name="message">
				{(field) => (
					<div className="space-y-1">
						<Label htmlFor={field.name}>Message (Optional)</Label>
						<Textarea
							id={field.name}
							value={field.state.value ?? ""}
							onBlur={field.handleBlur}
							onChange={(e) => field.handleChange(e.target.value)}
							placeholder="Add a message for this recommendation..."
						/>
					</div>
				)}
			</form.Field>

			<div className="flex justify-end gap-2 pt-4">
				<Button type="button" variant="outline" onClick={close}>
					Cancel
				</Button>
				<form.Subscribe
					selector={(state) => [state.canSubmit, state.isSubmitting]}
				>
					{([canSubmit, isSubmitting]) => (
						<Button type="submit" disabled={!canSubmit || isSubmitting}>
							{isSubmitting
								? "Saving..."
								: payload.initialData
									? "Update"
									: "Create"}
						</Button>
					)}
				</form.Subscribe>
			</div>
		</form>
	);
}
