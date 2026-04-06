import { formatUtcToMyt } from "@/lib/datetime";
import type { VoucherImageData } from "./types";

interface VoucherImageTemplateProps {
	data: VoucherImageData;
	qrCodeDataUrl: string;
	voucherImageBase64: string | null;
	noiseDataUrl: string;
	isPreview?: boolean;
}

/**
 * Voucher Image Template
 * Note: Satori does NOT support z-index.
 * Stacking is determined solely by the order of elements in the DOM (bottom-up).
 * To avoid clipping, we use absolute positioning for all layers.
 */
export function VoucherImageTemplate({
	data,
	qrCodeDataUrl,
	voucherImageBase64,
	noiseDataUrl,
	isPreview = false,
}: VoucherImageTemplateProps) {
	return (
		<div
			style={{
				height: "100%",
				width: "100%",
				display: "flex",
				flexDirection: "column",
				backgroundColor: "#000000",
				borderRadius: "0px",
				overflow: "hidden",
				fontFamily: "Geist",
				position: "relative",
			}}
		>
			{/* 1. Full Background Image (Lowest Layer) */}
			<div
				style={{
					position: "absolute",
					top: 0,
					left: 0,
					right: 0,
					bottom: 0,
					display: "flex",
				}}
			>
				{voucherImageBase64 ? (
					<img
						src={voucherImageBase64}
						style={{
							width: "100%",
							height: "100%",
							objectFit: "cover",
						}}
						alt="Voucher Background"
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
								objectFit: "cover",
							}}
							alt="Noise"
						/>
					</div>
				)}
			</div>

			{/* 2. Overlays for Legibility (Middle Layers) */}
			<div
				style={{
					position: "absolute",
					top: 0,
					left: 0,
					right: 0,
					height: "250px",
					background:
						"linear-gradient(to bottom, rgba(0,0,0,0.8), transparent)",
					display: "flex",
				}}
			/>
			<div
				style={{
					position: "absolute",
					bottom: 0,
					left: 0,
					right: 0,
					height: "500px",
					background:
						"linear-gradient(to top, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.6) 60%, transparent 100%)",
					display: "flex",
				}}
			/>

			{/* 3. Header: Restaurant Name (Upper Layer) */}
			<div
				style={{
					position: "absolute",
					top: isPreview ? "40px" : "0px",
					left: "0px",
					right: "0px",
					display: "flex",
					padding: "40px",
				}}
			>
				<span
					style={{
						color: "#ffffff",
						fontSize: "20px",
						fontWeight: 800,
						textTransform: "uppercase",
						letterSpacing: "2px",
						textShadow: "0 2px 8px rgba(0,0,0,0.9)",
						flex: 1,
					}}
				>
					{data.restaurant_name}
				</span>
			</div>

			{/* 4. Main Content: Voucher Details & QR Code (Upper Layer) */}
			<div
				style={{
					position: "absolute",
					bottom: "100px",
					left: "40px",
					right: "40px",
					display: "flex",
					flexDirection: "column",
				}}
			>
				<div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
					<h1
						style={{
							fontSize: "24px",
							fontWeight: 800,
							color: "#ffffff",
							margin: "0px",
							lineHeight: 1.2,
							textShadow: "0 2px 10px rgba(0,0,0,0.8)",
						}}
					>
						{data.voucher_name}
					</h1>

					<div
						style={{
							display: "flex",
							alignItems: "baseline",
							marginBottom: "2px",
						}}
					>
						<span
							style={{
								fontSize: "56px",
								fontWeight: 900,
								color: "#e11d48",
								lineHeight: 1,
								textShadow: "0 4px 20px rgba(225, 29, 72, 0.4)",
							}}
						>
							{data.voucher_type === "percentage"
								? `${Math.round(Number(data.value || 0))}%`
								: data.voucher_type === "fixed"
									? `RM${Number(data.value || 0).toFixed(2)}`
									: "FREE"}
						</span>
						{data.voucher_type !== "free_items" && (
							<span
								style={{
									fontSize: "20px",
									fontWeight: 900,
									color: "#e11d48",
									marginLeft: "8px",
									textTransform: "uppercase",
								}}
							>
								OFF
							</span>
						)}
					</div>

					<span
						style={{
							fontSize: "14px",
							color: "rgba(255,255,255,0.9)",
							fontWeight: 700,
							textTransform: "uppercase",
							letterSpacing: "1.5px",
						}}
					>
						On your next visit
					</span>

					<div
						style={{
							width: "100%",
							height: "2px",
							backgroundColor: "#e11d48",
							marginTop: "8px",
							borderRadius: "1px",
							boxShadow: "0 2px 4px rgba(225, 29, 72, 0.3)",
						}}
					/>

					{/* 8-Digit Code: Option 2 implementation */}
					{data.code && (
						<div
							style={{
								display: "flex",
								justifyContent: "center",
								marginTop: "12px",
							}}
						>
							<span
								style={{
									fontSize: "36px",
									fontWeight: 800,
									color: "#ffffff",
									letterSpacing: "2px",
									textShadow: "0 4px 12px rgba(0,0,0,0.9)",
									whiteSpace: "nowrap",
								}}
							>
								{data.code.length === 8
									? `${data.code.slice(0, 4)}-${data.code.slice(4)}`
									: data.code}
							</span>
						</div>
					)}
				</div>

				<div
					style={{
						display: "flex",
						justifyContent: "center",
						marginTop: "24px",
					}}
				>
					<div
						style={{
							backgroundColor: "rgba(255, 255, 255, 0.85)",
							padding: "8px",
							borderRadius: "16px",
							display: "flex",
							flexDirection: "column",
							alignItems: "center",
							boxShadow: "0 8px 32px rgba(0,0,0,0.5)",
						}}
					>
						<img
							src={qrCodeDataUrl}
							style={{
								width: "100px",
								height: "100px",
								borderRadius: "8px",
								opacity: isPreview ? 0.3 : 1,
							}}
							alt="QR Code"
						/>
					</div>
				</div>
			</div>

			{/* 5. Footer: Validity & Info (Upper Layer) */}
			<div
				style={{
					position: "absolute",
					bottom: "40px",
					left: "40px",
					right: "40px",
					display: "flex",
					justifyContent: "flex-end",
				}}
			>
				<div
					style={{
						display: "flex",
						flexDirection: "column",
						alignItems: "flex-end",
					}}
				>
					{data.valid_until && (
						<div style={{ display: "flex", alignItems: "center" }}>
							<span
								style={{ fontSize: "12px", color: "rgba(255,255,255,0.6)" }}
							>
								Valid until:
							</span>
							<span
								style={{
									fontSize: "12px",
									color: "#ffffff",
									fontWeight: 700,
									marginLeft: "6px",
								}}
							>
								{formatUtcToMyt(data.valid_until, "dd MMM yyyy")}
							</span>
						</div>
					)}
				</div>
			</div>

			{/* 6. Preview Banner (Highest Layer - rendered last for stacking) */}
			{isPreview && (
				<div
					style={{
						position: "absolute",
						top: 0,
						left: 0,
						width: "100%",
						height: "40px",
						backgroundColor: "#0284c7",
						color: "#ffffff",
						display: "flex",
						justifyContent: "center",
						alignItems: "center",
					}}
				>
					<span
						style={{
							fontSize: "14px",
							fontWeight: 900,
							textTransform: "uppercase",
							letterSpacing: "1.5px",
						}}
					>
						Preview Purpose Only
					</span>
				</div>
			)}
		</div>
	);
}
