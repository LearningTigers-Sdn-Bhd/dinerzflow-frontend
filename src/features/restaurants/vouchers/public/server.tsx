import { Resvg } from "@resvg/resvg-js";
import { createServerFn } from "@tanstack/react-start";
import satori from "satori";
import type { z } from "zod";
import { getFontData } from "@/lib/font-utils";
import {
	getImageDataUrl,
	getImageFromService,
	getNoiseDataUrl,
} from "@/lib/image-utils";
import { generateQRCode } from "@/lib/qr-code-utils";
import { saveImageToStorage } from "@/lib/storage-utils";
import { VoucherImageTemplate } from "./template";
import type { voucherImageDataSchema } from "./types";

/**
 * Core internal logic for generating a voucher image PNG.
 * Separated from createServerFn to allow direct calls from server routes.
 */
async function generateVoucherImageCore(
	data: z.infer<typeof voucherImageDataSchema>,
	isPreview: boolean,
) {
	try {
		console.log(
			`[generateVoucherImageCore] Starting generation for ${data.public_id} (preview: ${isPreview})`,
		);

		// 1. Parallelize data preparation with React-aware caching
		console.log(
			`[generateVoucherImageCore] Preparing assets for ${data.public_id}...`,
		);
		const [qrCodeDataUrl, fontData, voucherImageBase64] = await Promise.all([
			generateQRCode(data.public_id).catch((e) => {
				console.error("[generateVoucherImageCore] QR Generation failed:", e);
				throw e;
			}),
			getFontData().catch((e) => {
				console.error("[generateVoucherImageCore] Font Loading failed:", e);
				throw e;
			}),
			data.image_url
				? getImageDataUrl(data.image_url).then((res) => {
						if (!res)
							console.warn(
								`[generateVoucherImageCore] Background image fetch returned null for ${data.image_url}`,
							);
						return res;
					})
				: data.image_token
					? getImageFromService(data.image_token).catch((e) => {
							console.error(
								"[generateVoucherImageCore] Image Service failed:",
								e,
							);
							return null; // Fallback to no image instead of crashing
						})
					: Promise.resolve(null),
		]);

		const noiseDataUrl = getNoiseDataUrl();

		// 2. Render to SVG with Satori
		console.log("[generateVoucherImageCore] Rendering with Satori...");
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
			console.error("[generateVoucherImageCore] Satori rendering failed:", e);
			throw e;
		});

		// 3. Convert SVG to PNG with Resvg
		console.log("[generateVoucherImageCore] Converting to PNG with Resvg...");
		const resvg = new Resvg(svg, {
			background: "rgba(255, 255, 255, 0)",
			fitTo: {
				mode: "width",
				value: 800, // Higher resolution for export
			},
		});

		const pngData = resvg.render();
		const pngBuffer = pngData.asPng();

		console.log("[generateVoucherImageCore] Generation successful");

		// Persist to storage (both production and preview)
		const updatedAt = data.voucher_updated_at ?? data.updated_at ?? Date.now();
		const storageId = isPreview ? `PREVIEW-${data.public_id}` : data.public_id;

		// Fire and forget (don't block the response)
		saveImageToStorage(storageId, updatedAt, pngBuffer).catch((err) => {
			console.error("[generateVoucherImageCore] Async save failed:", err);
		});

		// Return the raw buffer and metadata
		return {
			buffer: Array.from(new Uint8Array(pngBuffer)),
			contentType: "image/png",
			cacheControl: isPreview ? "no-cache" : "no-cache, must-revalidate",
		};
	} catch (error) {
		console.error("[generateVoucherImageCore] Critical error:", error);
		throw error;
	}
}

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
		return generateVoucherImageCore(data, isPreview);
	});

/**
 * Standard Web Response wrapper for the generateVoucherImageCore logic.
 * Use this in API routes to bypass createServerFn RPC overhead.
 */
export async function generateVoucherImageResponse(
	data: z.infer<typeof voucherImageDataSchema>,
	options: { isPreview: boolean; cacheControlOverride?: string },
) {
	try {
		// IMPORTANT: Call generateVoucherImageCore DIRECTLY instead of generateVoucherImageFn.
		// generateVoucherImageFn is a createServerFn wrapper that uses RPC hashes.
		// Calling it from a server route context results in "Server function info not found".
		const result = await generateVoucherImageCore(data, options.isPreview);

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
