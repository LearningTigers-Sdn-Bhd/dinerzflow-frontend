import fs from "node:fs";
import path from "node:path";

// Global cache for font data
let cachedFontData: ArrayBuffer | null = null;

/**
 * Loads the Geist-SemiBold font for SVG rendering with Satori.
 * Uses in-memory caching to avoid redundant disk reads.
 */
export async function getFontData() {
	if (cachedFontData) {
		return cachedFontData;
	}

	// In production (Nitro), the public folder is moved to .output/public
	// In development, it's in the root public folder
	const relativePath = "fonts/Geist/static/Geist-SemiBold.ttf";
	const prodPath = path.resolve(process.cwd(), ".output/public", relativePath);
	const devPath = path.resolve(process.cwd(), "public", relativePath);

	const fontPath = fs.existsSync(prodPath) ? prodPath : devPath;

	if (!fs.existsSync(fontPath)) {
		throw new Error(
			`Font not found at: ${fontPath} (Checked: ${prodPath} and ${devPath})`,
		);
	}

	const rawFont = fs.readFileSync(fontPath);
	cachedFontData = rawFont.buffer.slice(
		rawFont.byteOffset,
		rawFont.byteOffset + rawFont.byteLength,
	);

	return cachedFontData;
}
