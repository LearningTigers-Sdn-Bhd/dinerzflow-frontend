import { getNoiseDataUrl } from "@/lib/image-utils";

interface OGImageTemplateProps {
	title: string;
	description?: string;
	iconDataUrl: string;
}

/**
 * Professional OG Image Template for DinerzFlow
 * Designed for Satori (1200x630 resolution)
 */
export function OGImageTemplate({
	title,
	description,
	iconDataUrl,
}: OGImageTemplateProps) {
	const noiseDataUrl = getNoiseDataUrl();

	return (
		<div
			style={{
				height: "100%",
				width: "100%",
				display: "flex",
				flexDirection: "column",
				backgroundColor: "#ffffff",
				fontFamily: "Geist",
				position: "relative",
				overflow: "hidden",
			}}
		>
			{/* Background Noise Layer */}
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
				<img
					src={noiseDataUrl}
					style={{
						width: "100%",
						height: "100%",
						objectFit: "cover",
						opacity: 0.05,
					}}
					alt="Background Noise"
				/>
			</div>

			{/* Accent Gradient */}
			<div
				style={{
					position: "absolute",
					top: -200,
					right: -200,
					width: 600,
					height: 600,
					borderRadius: "50%",
					background:
						"radial-gradient(circle, rgba(225, 29, 72, 0.08) 0%, transparent 70%)",
					display: "flex",
				}}
			/>

			<div
				style={{
					position: "absolute",
					bottom: -300,
					left: -200,
					width: 800,
					height: 800,
					borderRadius: "50%",
					background:
						"radial-gradient(circle, rgba(2, 132, 199, 0.05) 0%, transparent 70%)",
					display: "flex",
				}}
			/>

			{/* Main Content Container */}
			<div
				style={{
					display: "flex",
					flexDirection: "column",
					flex: 1,
					padding: "32px 80px 80px",
					justifyContent: "space-between",
					zIndex: 10,
				}}
			>
				{/* Top: Logo / Branding */}
				<div style={{ display: "flex", alignItems: "center" }}>
					<img
						src={iconDataUrl}
						alt="DinerzFlow Icon"
						style={{
							width: 192,
							height: 192,
							objectFit: "contain",
						}}
					/>
				</div>

				{/* Middle: Title & Description */}
				<div
					style={{
						display: "flex",
						flexDirection: "column",
						gap: 24,
						maxWidth: "90%",
					}}
				>
					<h1
						style={{
							fontSize: title.length > 40 ? 64 : 84,
							fontWeight: 900,
							lineHeight: 1.1,
							letterSpacing: "-3px",
							color: "#0f172a",
							margin: 0,
							padding: 0,
						}}
					>
						{title}
					</h1>
					{description && (
						<p
							style={{
								fontSize: 32,
								color: "#64748b",
								lineHeight: 1.5,
								fontWeight: 500,
								margin: 0,
								padding: 0,
							}}
						>
							{description}
						</p>
					)}
				</div>

				{/* Bottom: URL / CTA */}
				<div style={{ display: "flex", alignItems: "center" }}>
					<div
						style={{
							height: 2,
							flex: 1,
							backgroundColor: "#f1f5f9",
							marginRight: 40,
						}}
					/>
					<span
						style={{
							fontSize: 24,
							fontWeight: 600,
							color: "#e11d48",
							textTransform: "uppercase",
							letterSpacing: "2px",
						}}
					>
						dinerzflow.com
					</span>
				</div>
			</div>
		</div>
	);
}
