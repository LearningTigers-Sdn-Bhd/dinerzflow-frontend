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
					if (error instanceof Error && "response" in error) {
						const kyError = error as { response: Response };
						if (kyError.response.status === 404) {
							console.warn(
								`[api/image/vouchers] Voucher not found: ${params.publicId}`,
							);
							return new Response("Voucher not found", { status: 404 });
						}
					}

					console.error("[api/image/vouchers] Generation error:", error);
					return new Response("Failed to generate image", { status: 500 });
				}
			},
		},
	},
});
