import { createServerFn } from "@tanstack/react-start";
import ky from "ky";
import { env } from "@/server/lib/env";

export type ImageUploadResponse = {
	success: boolean;
	url: string;
	token: string;
};

export type ImageUploadInput = {
	image: File;
	folder?: string;
	slug?: string;
};

export const uploadImageFn = createServerFn({ method: "POST" })
	.inputValidator((data: unknown) => {
		if (!(data instanceof FormData)) {
			throw new Error("Invalid input: Expected FormData");
		}
		return data;
	})
	.handler(async ({ data }: { data: FormData }) => {
		const image = data.get("image") as File;
		const folder = (data.get("folder") as string) || "general";
		const slug = (data.get("slug") as string) || "default";

		if (!image) {
			throw new Error("Image is required");
		}

		try {
			// 1. Generate Presigned Token
			const presignResponse = await ky
				.get(`${env.VITE_IMAGE_SERVICE_URL}/presign`, {
					headers: {
						"X-Image-Service-Key": env.VITE_IMAGE_SERVICE_KEY,
					},
				})
				.json<{ token: string; signed_url: string }>();

			const { token } = presignResponse;

			// 2. Upload Image
			const formData = new FormData();
			formData.append("token", token);
			formData.append("image", image);
			formData.append("folder", folder);
			formData.append("slug", slug);

			const uploadResponse = await ky.post(
				`${env.VITE_IMAGE_SERVICE_URL}/uploads`,
				{
					body: formData,
					headers: {
						"X-Image-Service-Key": env.VITE_IMAGE_SERVICE_KEY,
					},
				},
			);

			if (!uploadResponse.ok) {
				throw new Error(`Upload failed with status: ${uploadResponse.status}`);
			}

			return {
				success: true,
				url: `${env.VITE_IMAGE_SERVICE_URL}/${token}`,
				token: token,
			} as ImageUploadResponse;
		} catch (error) {
			console.error("Image upload error:", error);
			throw new Error(
				error instanceof Error ? error.message : "Failed to upload image",
			);
		}
	});
