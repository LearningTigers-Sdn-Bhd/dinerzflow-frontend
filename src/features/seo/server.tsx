import { Resvg } from "@resvg/resvg-js";
import { createServerFn } from "@tanstack/react-start";
import satori from "satori";
import { getFontData } from "@/lib/font-utils";
import { getPublicPngDataUrl } from "@/lib/image-utils";
import { OGImageTemplate } from "./components/og-template";

/**
 * Server function to generate a dynamic OG image PNG.
 */
export const generateOgImageFn = createServerFn({ method: "GET" })
	.inputValidator((data: { title: string; description?: string }) => data)
	.handler(async ({ data: { title, description } }) => {
		try {
			console.log(`[generateOgImageFn] Starting generation for: ${title}`);

			const [fontData, iconDataUrl] = await Promise.all([
				getFontData(),
				getPublicPngDataUrl("assets/white-no-bg-icon.png"),
			]);

			// Render to SVG with Satori
			const svg = await satori(
				<OGImageTemplate
					title={title}
					description={description}
					iconDataUrl={iconDataUrl}
				/>,
				{
					width: 1200,
					height: 630,
					fonts: [
						{
							name: "Geist",
							data: fontData,
							style: "normal",
							weight: 600,
						},
					],
				},
			);

			// Convert SVG to PNG with Resvg
			const resvg = new Resvg(svg, {
				background: "rgba(255, 255, 255, 1)",
				fitTo: {
					mode: "width",
					value: 1200,
				},
			});

			const pngData = resvg.render();
			const pngBuffer = pngData.asPng();

			return {
				buffer: Array.from(new Uint8Array(pngBuffer)),
				contentType: "image/png",
				cacheControl: "public, max-age=31536000, immutable",
			};
		} catch (error) {
			console.error("[generateOgImageFn] Critical error:", error);
			throw error;
		}
	});

/**
 * Web Response wrapper for the OG image generation.
 */
export async function generateOgImageResponse(
	title: string,
	description?: string,
) {
	try {
		const result = await generateOgImageFn({ data: { title, description } });

		return new Response(new Uint8Array(result.buffer), {
			headers: {
				"Content-Type": result.contentType,
				"Cache-Control": result.cacheControl,
			},
		});
	} catch (error) {
		console.error("[generateOgImageResponse] Wrapper error:", error);
		return new Response("Internal Server Error", { status: 500 });
	}
}
