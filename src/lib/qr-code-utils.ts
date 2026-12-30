import QRCode from "qrcode";

/**
 * Generates a QR Code as a Data URL.
 */
export async function generateQRCode(text: string, width = 140) {
	try {
		return await QRCode.toDataURL(text, {
			margin: 1,
			width, // The default matches the voucher template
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
