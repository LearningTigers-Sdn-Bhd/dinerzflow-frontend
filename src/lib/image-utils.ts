import ky from "ky";
import { env } from "@/server/lib/env";

async function readPublicAsset(relativePath: string) {
	const [{ default: fs }, path] = await Promise.all([
		import("node:fs"),
		import("node:path"),
	]);

	const prodPath = path.resolve(process.cwd(), ".output/public", relativePath);
	const devPath = path.resolve(process.cwd(), "public", relativePath);
	const assetPath = fs.existsSync(prodPath) ? prodPath : devPath;

	if (!fs.existsSync(assetPath)) {
		throw new Error(
			`Public asset not found at: ${assetPath} (Checked: ${prodPath} and ${devPath})`,
		);
	}

	return fs.readFileSync(assetPath);
}

export const NOISE_SVG = `
<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
  <filter id="noiseFilter">
    <feTurbulence 
      type="fractalNoise" 
      baseFrequency="0.65" 
      numOctaves="3" 
      stitchTiles="stitch"/>
  </filter>
  <rect width="100%" height="100%" filter="url(#noiseFilter)" opacity="0.15"/>
</svg>`;

/**
 * Returns the Noise SVG as a Base64 Data URL.
 */
const NOISE_DATA_URL = `data:image/svg+xml;base64,${Buffer.from(NOISE_SVG).toString("base64")}`;

export function getNoiseDataUrl() {
	return NOISE_DATA_URL;
}

/**
 * Fetches an image from a URL and returns it as a Base64 Data URL.
 */
export async function getImageDataUrl(imageUrl: string) {
	try {
		console.log(`[getImageDataUrl] Fetching image: ${imageUrl}`);
		const response = await ky.get(imageUrl, {
			headers: {
				"ngrok-skip-browser-warning": "true",
			},
			timeout: 10000,
		});

		const contentType = response.headers.get("content-type") || "image/jpeg";

		if (!contentType.startsWith("image/")) {
			console.error(`[getImageDataUrl] Invalid content type: ${contentType}`);
			return null;
		}

		const imgBuffer = await response.arrayBuffer();
		return `data:${contentType};base64,${Buffer.from(imgBuffer).toString("base64")}`;
	} catch (error) {
		console.error(
			`[getImageDataUrl] Failed to fetch image from ${imageUrl}:`,
			error,
		);
		return null; // Return null instead of throwing to allow generation to continue without background
	}
}

/**
 * @deprecated Use getImageDataUrl instead.
 * Fetches an image from the image service and returns it as a Base64 Data URL.
 */
export async function getImageFromService(imageToken: string) {
	const imgUrl = `${env.VITE_IMAGE_SERVICE_URL}/${imageToken}/opt?w=800&h=480&type=jpeg`;
	return getImageDataUrl(imgUrl);
}

/**
 * Loads a PNG from public assets and returns a Base64 Data URL.
 */
export async function getPublicPngDataUrl(relativePath: string) {
	const buffer = await readPublicAsset(relativePath);
	return `data:image/png;base64,${Buffer.from(buffer).toString("base64")}`;
}
