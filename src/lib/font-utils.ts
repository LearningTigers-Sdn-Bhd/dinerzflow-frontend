import fs from "node:fs";
import path from "node:path";

/**
 * Loads the Geist-SemiBold font for SVG rendering with Satori.
 */
export async function getFontData() {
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
	return rawFont.buffer.slice(
		rawFont.byteOffset,
		rawFont.byteOffset + rawFont.byteLength,
	);
}
