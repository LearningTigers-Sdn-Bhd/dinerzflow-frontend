import { Resvg } from "@resvg/resvg-js";
import { createServerFn } from "@tanstack/react-start";
import satori from "satori";
import type { z } from "zod";
import { getFontData } from "@/lib/font-utils";
import { getImageFromService, getNoiseDataUrl } from "@/lib/image-utils";
import { generateQRCode } from "@/lib/qr-code-utils";
import { saveImageToStorage } from "@/lib/storage-utils";
import { VoucherImageTemplate } from "./template";
import type { voucherImageDataSchema } from "./types";

/**
 * Server function to generate a voucher image PNG.
 * Follows TanStack Start best practices with createServerFn.
 */
export const generateVoucherImageFn = createServerFn({ method: "POST" })
	.inputValidator(
		(data: {
			data: z.infer<typeof voucherImageDataSchema>;
			isPreview: boolean;
		}) => data,
	)
	.handler(async ({ data: { data, isPreview } }) => {
		try {
			console.log(
				`[generateVoucherImageFn] Starting generation for ${data.public_id} (preview: ${isPreview})`,
			);

			// 1. Parallelize data preparation with React-aware caching
			const [qrCodeDataUrl, fontData, voucherImageBase64] = await Promise.all([
				generateQRCode(data.public_id).catch((e) => {
					console.error("[generateVoucherImageFn] QR Generation failed:", e);
					throw e;
				}),
				getFontData().catch((e) => {
					console.error("[generateVoucherImageFn] Font Loading failed:", e);
					throw e;
				}),
				data.image_token
					? getImageFromService(data.image_token).catch((e) => {
							console.error(
								"[generateVoucherImageFn] Image Service failed:",
								e,
							);
							return null; // Fallback to no image instead of crashing
						})
					: Promise.resolve(null),
			]);

			const noiseDataUrl = getNoiseDataUrl();

			// 2. Render to SVG with Satori
			console.log("[generateVoucherImageFn] Rendering with Satori...");
			const svg = await satori(
				<VoucherImageTemplate
					data={data}
					qrCodeDataUrl={qrCodeDataUrl}
					voucherImageBase64={voucherImageBase64}
					noiseDataUrl={noiseDataUrl}
					isPreview={isPreview}
				/>,
				{
					width: 400,
					height: 700,
					fonts: [
						{
							name: "Geist",
							data: fontData,
							style: "normal",
							weight: 600,
						},
					],
				},
			).catch((e) => {
				console.error("[generateVoucherImageFn] Satori rendering failed:", e);
				throw e;
			});

			// 3. Convert SVG to PNG with Resvg
			console.log("[generateVoucherImageFn] Converting to PNG with Resvg...");
			const resvg = new Resvg(svg, {
				background: "rgba(255, 255, 255, 0)",
				fitTo: {
					mode: "width",
					value: 800, // Higher resolution for export
				},
			});

			const pngData = resvg.render();
			const pngBuffer = pngData.asPng();

			console.log("[generateVoucherImageFn] Generation successful");

			// Persist to storage (both production and preview)
			const updatedAt =
				data.voucher_updated_at ?? data.updated_at ?? Date.now();
			const storageId = isPreview
				? `PREVIEW-${data.public_id}`
				: data.public_id;

			// Fire and forget (don't block the response)
			saveImageToStorage(storageId, updatedAt, pngBuffer).catch((err) => {
				console.error("[generateVoucherImageFn] Async save failed:", err);
			});

			// Return the raw buffer and let the caller decide how to wrap it
			return {
				buffer: Array.from(new Uint8Array(pngBuffer)),
				contentType: "image/png",
				cacheControl: isPreview
					? "no-cache"
					: "no-cache, must-revalidate",
			};
		} catch (error) {
			console.error("[generateVoucherImageFn] Critical error:", error);
			throw error;
		}
	});

/**
 * Standard Web Response wrapper for the generateVoucherImageFn server function.
 * Use this in API routes.
 */
export async function generateVoucherImageResponse(
	data: z.infer<typeof voucherImageDataSchema>,
	options: { isPreview: boolean; cacheControlOverride?: string },
) {
	try {
		const result = await generateVoucherImageFn({
			data: { data, isPreview: options.isPreview },
		});

		return new Response(new Uint8Array(result.buffer), {
			headers: {
				"Content-Type": result.contentType,
				"Cache-Control": options.cacheControlOverride || result.cacheControl,
			},
		});
	} catch (error) {
		console.error("[generateVoucherImageResponse] Wrapper error:", error);
		return new Response("Internal Server Error", { status: 500 });
	}
}
