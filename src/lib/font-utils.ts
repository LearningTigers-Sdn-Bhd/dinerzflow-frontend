import fs from "node:fs";
import path from "node:path";

/**
 * Loads the Geist-SemiBold font for SVG rendering with Satori.
 */
export async function getFontData() {
	const fontPath = path.resolve(
		process.cwd(),
		"public/fonts/Geist/static/Geist-SemiBold.ttf",
	);

	if (!fs.existsSync(fontPath)) {
		throw new Error(`Font not found at: ${fontPath}`);
	}

	const rawFont = fs.readFileSync(fontPath);
	return rawFont.buffer.slice(
		rawFont.byteOffset,
		rawFont.byteOffset + rawFont.byteLength,
	);
}
