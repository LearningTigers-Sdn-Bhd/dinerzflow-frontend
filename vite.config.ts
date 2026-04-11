import contentCollections from "@content-collections/vite";
import tailwindcss from "@tailwindcss/vite";
import { devtools } from "@tanstack/devtools-vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { nitro } from "nitro/vite";
import { defineConfig } from "vite";
import { VitePWA } from "vite-plugin-pwa";

const config = defineConfig({
	resolve: {
		tsconfigPaths: true,
	},
	optimizeDeps: {
		exclude: ["@resvg/resvg-js", "satori"],
		include: ["html5-qrcode", "lucide-react"],
	},
	ssr: {
		external: ["@resvg/resvg-js", "satori", "html5-qrcode"],
	},
	plugins: [
		contentCollections(),
		devtools(),
		nitro({
			traceDeps: ["@resvg/resvg-js"],
			compressPublicAssets: true,
		}),
		tailwindcss(),
		tanstackStart({
			sitemap: {
				enabled: true,
				host: "https://dinerzflow.com",
			},
		}),
		viteReact(),
		VitePWA({
			registerType: "autoUpdate",
			injectRegister: "auto",
			outDir: ".output/public",
			manifest: false,
			includeAssets: [
				"favicon.ico",
				"logo192.png",
				"logo512.png",
				"maskable-icon.png",
			],
			workbox: {
				globPatterns: ["**/*.{js,css,html,ico,png,svg,woff2}"],
				runtimeCaching: [
					{
						urlPattern: ({ request }) => request.destination === "image",
						handler: "CacheFirst",
						options: {
							cacheName: "images",
							expiration: {
								maxEntries: 60,
								maxAgeSeconds: 60 * 60 * 24 * 30,
							},
						},
					},
					{
						urlPattern: ({ url }) => url.pathname.startsWith("/api/"),
						handler: "NetworkFirst",
						options: {
							cacheName: "api-cache",
							networkTimeoutSeconds: 5,
							expiration: {
								maxEntries: 100,
								maxAgeSeconds: 60 * 60 * 24,
							},
						},
					},
				],
			},
		}),
	],
});

export default config;
