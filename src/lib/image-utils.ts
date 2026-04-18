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
		const imgBuffer = await ky.get(imageUrl).arrayBuffer();
		// Extract content type from URL or assume jpeg
		const contentType = imageUrl.toLowerCase().endsWith(".png")
			? "image/png"
			: "image/jpeg";
		return `data:${contentType};base64,${Buffer.from(imgBuffer).toString("base64")}`;
	} catch (error) {
		console.error("Failed to fetch image from URL:", error);
		throw error;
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
