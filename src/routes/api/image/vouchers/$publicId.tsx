import { createFileRoute } from "@tanstack/react-router";
import ky from "ky";
import { generateVoucherImageResponse } from "@/features/restaurants/vouchers/public/server";
import type { VoucherImageData } from "@/features/restaurants/vouchers/public/types";
import { getApiBaseUrl } from "@/server/lib/server-request";

export const Route = createFileRoute("/api/image/vouchers/$publicId")({
	server: {
		handlers: {
			GET: async ({ params }) => {
				try {
					// 1. Fetch data from backend
					const response = await ky
						.get(`${getApiBaseUrl()}/api/v1/generate-image/${params.publicId}`)
						.json<VoucherImageData>();

					// 2. Return generated image using unified logic
					return await generateVoucherImageResponse(response, {
						isPreview: false,
					});
				} catch (error) {
					console.error("Voucher image generation error:", error);
					return new Response("Failed to generate image", { status: 500 });
				}
			},
		},
	},
});
