import { createFileRoute } from "@tanstack/react-router";
import ky from "ky";
import { generateVoucherImageResponse } from "@/features/restaurants/vouchers/public/server";
import type { VoucherImageData } from "@/features/restaurants/vouchers/public/types";
import { getImageFromStorage } from "@/lib/storage-utils";
import { getApiBaseUrl } from "@/server/lib/server-request";

export const Route = createFileRoute("/api/image/vouchers/preview/$publicId")({
	server: {
		handlers: {
			GET: async ({ params }) => {
				try {
					// 1. Fetch preview data from backend (needed for updated_at cache key)
					const response = await ky
						.get(
							`${getApiBaseUrl()}/api/v1/generate-preview/${params.publicId}`,
						)
						.json<VoucherImageData>();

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
					if (error instanceof Error && "response" in error) {
						const kyError = error as { response: Response };
						if (kyError.response.status === 404) {
							console.warn(
								`[api/image/vouchers/preview] Voucher template not found: ${params.publicId}`,
							);
							return new Response("Voucher template not found", {
								status: 404,
							});
						}
					}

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
