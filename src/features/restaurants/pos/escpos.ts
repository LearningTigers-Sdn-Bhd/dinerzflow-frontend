// ESC/POS, the command language of almost every receipt printer.
const INIT = [0x1b, 0x40];
const FEED_AND_CUT = [0x1b, 0x64, 4, 0x1d, 0x56, 1];

/** Pulses both drawer pins, since drawers are wired to either one. */
export const OPEN_DRAWER = new Uint8Array([
	0x1b, 0x70, 0, 25, 250, 0x1b, 0x70, 1, 25, 250,
]);

// Cheap printers have a small buffer, so a tall picture goes over in bands.
const BAND_HEIGHT = 128;

/**
 * Turns a picture into printer bytes. Printing a picture and not text means Chinese, Tamil and
 * accented names come out right on any printer. The width must be a multiple of 8.
 */
export function encodeImage(
	rgba: Uint8ClampedArray,
	width: number,
	height: number,
): Uint8Array {
	const bytes: number[] = [...INIT];
	const rowBytes = width / 8;

	for (let top = 0; top < height; top += BAND_HEIGHT) {
		const rows = Math.min(BAND_HEIGHT, height - top);
		bytes.push(0x1d, 0x76, 0x30, 0);
		bytes.push(rowBytes & 0xff, rowBytes >> 8, rows & 0xff, rows >> 8);
		for (let y = top; y < top + rows; y++) {
			for (let column = 0; column < rowBytes; column++) {
				let byte = 0;
				for (let bit = 0; bit < 8; bit++) {
					const pixel = (y * width + column * 8 + bit) * 4;
					const light = (rgba[pixel] + rgba[pixel + 1] + rgba[pixel + 2]) / 3;
					if (light < 128) byte |= 0x80 >> bit;
				}
				bytes.push(byte);
			}
		}
	}

	bytes.push(...FEED_AND_CUT);
	return new Uint8Array(bytes);
}
