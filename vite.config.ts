import tailwindcss from "@tailwindcss/vite";
import { devtools } from "@tanstack/devtools-vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { nitro } from "nitro/vite";
import { defineConfig } from "vite";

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
	],
});

export default config;
