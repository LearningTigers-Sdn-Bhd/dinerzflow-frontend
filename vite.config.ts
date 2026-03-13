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
	},
	ssr: {
		external: ["@resvg/resvg-js", "satori"],
	},
	plugins: [
		devtools(),
		nitro({
			rollupConfig: {
				external: [/@resvg\/resvg-js/],
			},
		}),
		tailwindcss(),
		tanstackStart(),
		viteReact(),
	],
});

export default config;
