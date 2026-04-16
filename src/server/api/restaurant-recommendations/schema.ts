import { z } from "zod";

export const restaurantRecommendationSchema = z.object({
	public_id: z.string(),
	name: z.string(),
	media_type: z.enum(["image", "pdf"]),
	message: z.string().nullable(),
	send_order: z.number().int().positive(),
	image_url: z.string().optional().nullable(),
	document_url: z.string().optional().nullable(),
	created_at: z.string(),
	updated_at: z.string(),
});

export type RestaurantRecommendation = z.infer<
	typeof restaurantRecommendationSchema
>;

export const restaurantRecommendationFormSchema = z.object({
	name: z.string().min(1, "Name is required"),
	media_type: z.enum(["image", "pdf"]),
	message: z.string().optional().nullable(),
	image_token: z.string().optional().nullable(),
	document: z.instanceof(File).optional().nullable(),
});

export type RestaurantRecommendationFormInput = z.input<
	typeof restaurantRecommendationFormSchema
>;
export type RestaurantRecommendationFormOutput = z.output<
	typeof restaurantRecommendationFormSchema
>;
