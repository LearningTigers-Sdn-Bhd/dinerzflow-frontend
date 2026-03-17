import type { VoucherImageData } from "./types";

interface VoucherImageTemplateProps {
	data: VoucherImageData;
	qrCodeDataUrl: string;
	voucherImageBase64: string | null;
	noiseDataUrl: string;
	isPreview?: boolean;
}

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
			{/* Preview Banner */}
			{isPreview && (
				<div
					style={{
						width: "100%",
						backgroundColor: "#0284c7", // sky-600
						color: "#ffffff",
						padding: "10px",
						display: "flex",
						justifyContent: "center",
						alignItems: "center",
						zIndex: 100,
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

			{/* 1. Full Background Image */}
			<div
				style={{
					position: "absolute",
					top: isPreview ? "40px" : 0, // Push down if banner is present (approx 10px padding + 20px text)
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

			{/* 2. Overlays for Legibility */}
			<div
				style={{
					position: "absolute",
					top: isPreview ? "40px" : 0,
					left: 0,
					right: 0,
					height: "250px",
					background:
						"linear-gradient(to bottom, rgba(0,0,0,0.7), transparent)",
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

			{/* 3. Header: Restaurant Name */}
			<div
				style={{
					position: "relative",
					display: "flex",
					justifyContent: "space-between",
					alignItems: "center",
					padding: "40px",
					zIndex: 10,
					marginTop: isPreview ? "0px" : "0px",
				}}
			>
				<span
					style={{
						color: "#ffffff",
						fontSize: "20px",
						fontWeight: 800,
						textTransform: "uppercase",
						letterSpacing: "2px",
						textShadow: "0 2px 8px rgba(0,0,0,0.8)",
						flex: 1,
					}}
				>
					{data.restaurant_name}
				</span>
			</div>

			{/* 4. Main Content: Voucher Details & QR Code */}
			<div
				style={{
					position: "absolute",
					bottom: "120px",
					left: "40px",
					right: "40px",
					display: "flex",
					flexDirection: "column",
					zIndex: 10,
				}}
			>
				{/* Unified Column for Name, Value, Text, and Separator */}
				<div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
					<h1
						style={{
							fontSize: "32px",
							fontWeight: 800,
							color: "#ffffff",
							margin: "0px",
							lineHeight: 1.1,
							textShadow: "0 2px 10px rgba(0,0,0,0.8)",
						}}
					>
						{data.voucher_name}
					</h1>

					<div style={{ display: "flex", alignItems: "baseline" }}>
						<span
							style={{
								fontSize: "64px",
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
									fontSize: "24px",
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
							fontSize: "16px",
							color: "rgba(255,255,255,0.9)",
							fontWeight: 700,
							textTransform: "uppercase",
							letterSpacing: "1.5px",
						}}
					>
						On your next visit
					</span>

					{/* Full Width Separator */}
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
				</div>

				{/* QR Code Section (Now above Validity) */}
				<div
					style={{
						display: "flex",
						justifyContent: "center",
						marginTop: "32px",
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
						{/* Public ID hidden per request */}
						{/* <span
							style={{
								fontSize: "9px",
								color: "#000000",
								marginTop: "6px",
								fontWeight: 800,
								fontFamily: "monospace",
								letterSpacing: "0.5px",
								opacity: isPreview ? 0.5 : 0.8,
							}}
						>
							{isPreview ? "PREVIEW-ONLY" : data.public_id}
						</span> */}
					</div>
				</div>
			</div>

			{/* 5. Footer: Validity & Info (Moved to bottom right) */}
			<div
				style={{
					position: "absolute",
					bottom: "40px",
					left: "40px",
					right: "40px",
					display: "flex",
					justifyContent: "flex-end",
					zIndex: 20,
				}}
			>
				<div
					style={{
						display: "flex",
						flexDirection: "column",
						alignItems: "flex-end",
					}}
				>
					{/* Commented out Issued to: - will be used later */}
					{/* {!isPreview && (
						<div
							style={{
								display: "flex",
								alignItems: "center",
								marginBottom: "2px",
							}}
						>
							<span
								style={{ fontSize: "12px", color: "rgba(255,255,255,0.6)" }}
							>
								Issued to:
							</span>
							<span
								style={{
									fontSize: "12px",
									color: "#ffffff",
									fontWeight: 700,
									marginLeft: "6px",
								}}
							>
								{data.customer_name}
							</span>
						</div>
					)} */}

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
								{new Date(data.valid_until).toLocaleDateString("en-GB", {
									day: "2-digit",
									month: "short",
									year: "numeric",
								})}
							</span>
						</div>
					)}
				</div>
			</div>
		</div>
	);
}
