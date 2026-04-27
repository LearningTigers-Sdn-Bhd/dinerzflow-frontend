import { createFileRoute } from "@tanstack/react-router";
import { generateVoucherImageResponse } from "@/features/restaurants/vouchers/public/server";
import type { VoucherImageData } from "@/features/restaurants/vouchers/public/types";
import { apiRequest } from "@/server/lib/api-client";
import { getApiBaseUrl } from "@/server/lib/server-request";

export const Route = createFileRoute("/api/image/vouchers/$publicId")({
	server: {
		handlers: {
			GET: async ({ params }) => {
				try {
					// 1. Fetch latest data from backend using V2
					const result = await apiRequest.get<VoucherImageData>(
						`${getApiBaseUrl()}/api/v2/public/images/generate-image/${params.publicId}`,
					);

					const response = result.data;
					const version =
						response.voucher_updated_at ?? response.updated_at ?? Date.now();

					console.log(
						`[api/image/vouchers] Fresh generation: ${params.publicId} (v${version})`,
					);

					// 2. Always return a fresh generated image
					return await generateVoucherImageResponse(response, {
						isPreview: false,
						cacheControlOverride: "no-store, no-cache, must-revalidate",
					});
				} catch (error) {
					console.error("[api/image/vouchers] Generation error:", error);
					return new Response("Failed to generate image", { status: 500 });
				}
			},
		},
	},
});
