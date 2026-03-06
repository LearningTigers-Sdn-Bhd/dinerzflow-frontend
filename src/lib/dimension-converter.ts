// Conversion helpers for pixel dimensions to physical units
// Based on 96 DPI (standard screen DPI)

const DPI = 96;
const PIXELS_PER_INCH = DPI;
const PIXELS_PER_CM = DPI / 2.54;
const PIXELS_PER_M = PIXELS_PER_CM * 100;

export function pxToInches(px: number): number {
	return px / PIXELS_PER_INCH;
}

export function pxToCm(px: number): number {
	return px / PIXELS_PER_CM;
}

export function pxToMeters(px: number): number {
	return px / PIXELS_PER_M;
}

export function formatDimensions(px: number): {
	cm: string;
	in: string;
	m: string;
} {
	return {
		cm: pxToCm(px).toFixed(1),
		in: pxToInches(px).toFixed(2),
		m: pxToMeters(px).toFixed(2),
	};
}
