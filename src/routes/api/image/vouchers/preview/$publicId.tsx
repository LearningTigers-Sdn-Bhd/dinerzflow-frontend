import fs from "node:fs";
import path from "node:path";
import { Resvg } from "@resvg/resvg-js";
import { createFileRoute } from "@tanstack/react-router";
import ky from "ky";
import QRCode from "qrcode";
import satori from "satori";
import { env } from "@/server/lib/env";
import { getApiBaseUrl } from "@/server/lib/server-request";

interface VoucherPreviewResponse {
	public_id: string;
	restaurant_name: string;
	voucher_name: string;
	voucher_type: "percentage" | "fixed" | "free_items";
	value: string | number | null;
	valid_until: string | null;
	image_token?: string | null;
}

const NOISE_SVG = `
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

export const Route = createFileRoute("/api/image/vouchers/preview/$publicId")({
	server: {
		handlers: {
			GET: async ({ params }) => {
				try {
					// 1. Fetch preview data from backend
					const response = await ky
						.get(
							`${getApiBaseUrl()}/api/v1/generate-preview/${params.publicId}`,
						)
						.json<VoucherPreviewResponse>();

					// 2. Generate QR Code placeholder
					const qrCodeDataUrl = await QRCode.toDataURL(response.public_id, {
						margin: 1,
						width: 120,
						color: {
							dark: "#000000",
							light: "#ffffff",
						},
					});

					// 3. Load Font (Geist) from local public directory
					const fontPath = path.resolve(
						process.cwd(),
						"public/fonts/Geist/static/Geist-SemiBold.ttf",
					);
					const rawFont = fs.readFileSync(fontPath);
					const fontData = rawFont.buffer.slice(
						rawFont.byteOffset,
						rawFont.byteOffset + rawFont.byteLength,
					);

					// 4. Fetch Voucher Image if exists
					let voucherImageBase64: string | null = null;
					if (response.image_token) {
						try {
							// Satori doesn't support WebP, so we use JPEG
							const imgUrl = `${env.VITE_IMAGE_SERVICE_URL}/${response.image_token}/opt?w=800&h=480&type=jpeg`;
							const imgBuffer = await ky
								.get(imgUrl, {
									headers: {
										"X-Image-Service-Key": env.VITE_IMAGE_SERVICE_KEY,
									},
								})
								.arrayBuffer();
							voucherImageBase64 = `data:image/jpeg;base64,${Buffer.from(imgBuffer).toString("base64")}`;
						} catch (e) {
							console.error("Failed to fetch voucher image preview:", e);
						}
					}

					const noiseDataUrl = `data:image/svg+xml;base64,${Buffer.from(NOISE_SVG).toString("base64")}`;

					// 5. Render to SVG with Satori
					const svg = await satori(
						<div
							style={{
								height: "100%",
								width: "100%",
								display: "flex",
								flexDirection: "column",
								backgroundColor: "#ffffff",
								borderRadius: "32px",
								border: "1px solid #e2e8f0",
								overflow: "hidden",
								fontFamily: "Geist",
								position: "relative",
							}}
						>
							{/* Top Section: Image or Gradient */}
							<div
								style={{
									width: "100%",
									height: "240px",
									display: "flex",
									position: "relative",
									overflow: "hidden",
								}}
							>
								{voucherImageBase64 ? (
									<img
										src={voucherImageBase64}
										style={{
											width: "100%",
											height: "100%",
										}}
										alt="Voucher"
									/>
								) : (
									<div
										style={{
											width: "100%",
											height: "100%",
											display: "flex",
											background: "linear-gradient(135deg, #e11d48, #881337)",
											position: "relative",
										}}
									>
										<img
											src={noiseDataUrl}
											style={{
												position: "absolute",
												top: "0px",
												left: "0px",
												right: "0px",
												bottom: "0px",
												width: "100%",
												height: "100%",
											}}
											alt="Noise"
										/>
									</div>
								)}
								{/* Gradient Overlay */}
								<div
									style={{
										position: "absolute",
										bottom: "0px",
										left: "0px",
										right: "0px",
										height: "120px",
										background:
											"linear-gradient(to top, rgba(0,0,0,0.6), rgba(0,0,0,0))",
										display: "flex",
									}}
								/>
								<span
									style={{
										position: "absolute",
										bottom: "24px",
										left: "32px",
										color: "#ffffff",
										fontSize: "14px",
										fontWeight: 600,
										textTransform: "uppercase",
										letterSpacing: "1px",
										opacity: 0.9,
									}}
								>
									{response.restaurant_name}
								</span>

								{/* Preview Badge */}
								<div
									style={{
										position: "absolute",
										top: "24px",
										right: "24px",
										backgroundColor: "rgba(0,0,0,0.5)",
										padding: "6px 12px",
										borderRadius: "9999px",
										color: "#ffffff",
										fontSize: "10px",
										fontWeight: "bold",
										textTransform: "uppercase",
										letterSpacing: "1px",
										border: "1px solid rgba(255,255,255,0.2)",
										display: "flex",
									}}
								>
									Preview Mode
								</div>
							</div>

							{/* Main Content */}
							<div
								style={{
									flex: 1,
									display: "flex",
									flexDirection: "column",
									padding: "32px",
									backgroundColor: "#ffffff",
									borderTopLeftRadius: "32px",
									borderTopRightRadius: "32px",
									marginTop: "-32px",
									position: "relative",
								}}
							>
								<div
									style={{
										display: "flex",
										flexDirection: "column",
										marginBottom: "24px",
									}}
								>
									<h1
										style={{
											fontSize: "28px",
											fontWeight: 800,
											color: "#0f172a",
											margin: "0px",
											lineHeight: 1.2,
										}}
									>
										{response.voucher_name}
									</h1>
									<div
										style={{
											display: "flex",
											alignItems: "center",
											marginTop: "8px",
										}}
									>
										<span
											style={{
												fontSize: "48px",
												fontWeight: 900,
												color: "#e11d48",
											}}
										>
											{response.voucher_type === "percentage"
												? `${response.value}%`
												: response.voucher_type === "fixed"
													? `RM${response.value}`
													: "FREE"}
										</span>
										<span
											style={{
												fontSize: "16px",
												color: "#64748b",
												marginLeft: "12px",
												fontWeight: 500,
												textTransform: "uppercase",
												letterSpacing: "0.5px",
											}}
										>
											Off Your Visit
										</span>
									</div>
								</div>

								{/* QR Code Section */}
								<div
									style={{
										display: "flex",
										flexDirection: "column",
										alignItems: "center",
										justifyContent: "center",
										padding: "24px",
										backgroundColor: "#f8fafc",
										borderRadius: "24px",
										border: "1px dashed #cbd5e1",
										marginTop: "auto",
									}}
								>
									<img
										src={qrCodeDataUrl}
										style={{
											width: "140px",
											height: "140px",
											borderRadius: "12px",
											backgroundColor: "#ffffff",
											padding: "8px",
											opacity: 0.5,
										}}
										alt="QR Code"
									/>
									<span
										style={{
											fontSize: "11px",
											color: "#94a3b8",
											marginTop: "12px",
											fontFamily: "monospace",
											letterSpacing: "0.5px",
											opacity: 0.5,
										}}
									>
										{response.public_id}
									</span>
								</div>

								{/* Footer */}
								<div
									style={{
										display: "flex",
										flexDirection: "column",
										marginTop: "24px",
									}}
								>
									<div style={{ display: "flex", alignItems: "center" }}>
										<div
											style={{
												width: "100%",
												height: "12px",
												backgroundColor: "#f1f5f9",
												borderRadius: 4,
												marginBottom: "4px",
											}}
										/>
									</div>
									{response.valid_until ? (
										<div
											style={{
												display: "flex",
												alignItems: "center",
												marginTop: "4px",
											}}
										>
											<span style={{ fontSize: "12px", color: "#94a3b8" }}>
												Valid until:
											</span>
											<span
												style={{
													fontSize: "12px",
													color: "#e11d48",
													fontWeight: 600,
													marginLeft: "4px",
												}}
											>
												{new Date(response.valid_until).toLocaleDateString(
													"en-GB",
													{
														day: "2-digit",
														month: "short",
														year: "numeric",
													},
												)}
											</span>
										</div>
									) : null}
								</div>
							</div>
						</div>,
						{
							width: 400,
							height: 700,
							fonts: [
								{
									name: "Geist",
									data: fontData,
									style: "normal",
									weight: 600,
								},
							],
						},
					);

					// 6. Convert SVG to PNG with Resvg
					const resvg = new Resvg(svg, {
						background: "rgba(255, 255, 255, 0)",
						fitTo: {
							mode: "width",
							value: 800,
						},
					});
					const pngData = resvg.render();
					const pngBuffer = pngData.asPng();

					return new Response(new Uint8Array(pngBuffer), {
						headers: {
							"Content-Type": "image/png",
							"Cache-Control": "no-cache",
						},
					});
				} catch (error) {
					console.error("Voucher preview image generation error:", error);
					return new Response("Failed to generate preview image", {
						status: 500,
					});
				}
			},
		},
	},
});
