import QRCode from "qrcode";

/**
 * Generates a QR Code as a Data URL.
 */
export async function generateQRCode(text: string) {
	try {
		return await QRCode.toDataURL(text, {
			margin: 1,
			width: 140, // Match template size
			color: {
				dark: "#000000",
				light: "#ffffff",
			},
		});
	} catch (error) {
		console.error("QR Code generation failed:", error);
		throw error;
	}
}
