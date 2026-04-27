import { createFileRoute } from "@tanstack/react-router";
import { generateVoucherImageResponse } from "@/features/restaurants/vouchers/public/server";
import type { VoucherImageData } from "@/features/restaurants/vouchers/public/types";
import { getImageFromStorage } from "@/lib/storage-utils";
import { apiRequest } from "@/server/lib/api-client";
import { getApiBaseUrl } from "@/server/lib/server-request";

export const Route = createFileRoute("/api/image/vouchers/preview/$publicId")({
	server: {
		handlers: {
			GET: async ({ params }) => {
				try {
					// 1. Fetch preview data from backend using V2 (needed for updated_at cache key)
					const result = await apiRequest.get<VoucherImageData>(
						`${getApiBaseUrl()}/api/v2/public/images/generate-preview/${params.publicId}`,
					);

					const response = result.data;
					const updatedAt = response.updated_at || Date.now();
					const storageId = `PREVIEW-${params.publicId}`;

					// 2. Check persistence layer first
					const storedImage = await getImageFromStorage(storageId, updatedAt);
					if (storedImage) {
						console.log(
							`[api/image/vouchers/preview] Cache HIT: ${storageId} (v${updatedAt})`,
						);
						return new Response(new Uint8Array(storedImage), {
							headers: {
								"Content-Type": "image/png",
								"Cache-Control": "no-cache", // Previews should always re-validate but will hit the disk HIT
							},
						});
					}

					console.log(
						`[api/image/vouchers/preview] Cache MISS: ${storageId} (v${updatedAt})`,
					);

					// 3. Return generated image using unified logic
					return await generateVoucherImageResponse(response, {
						isPreview: true,
					});
				} catch (error) {
					console.error(
						"[api/image/vouchers/preview] Generation error:",
						error,
					);
					return new Response("Failed to generate preview image", {
						status: 500,
					});
				}
			},
		},
	},
});
