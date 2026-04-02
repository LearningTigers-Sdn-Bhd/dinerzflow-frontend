import { createFileRoute } from "@tanstack/react-router";
import { generateOgImageResponse } from "@/features/seo/server";

/**
 * Dynamic OG Image API Route.
 * Generates a PNG based on 'title' and 'description' query parameters.
 *
 * Location: /api/image/og
 * Pattern: /api/image/og?title=...&description=...
 */
export const Route = createFileRoute("/api/image/og")({
	server: {
		handlers: {
			GET: async ({ request }) => {
				const url = new URL(request.url);
				const title = url.searchParams.get("title") || "DinerzFlow";
				const description = url.searchParams.get("description") || undefined;

				try {
					return await generateOgImageResponse(title, description);
				} catch (error) {
					console.error("[api/image/og] Generation error:", error);
					return new Response("Failed to generate image", { status: 500 });
				}
			},
		},
	},
});
