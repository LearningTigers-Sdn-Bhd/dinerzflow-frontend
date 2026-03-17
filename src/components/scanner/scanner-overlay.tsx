import { Loader2, QrCode } from "lucide-react";

interface ScannerOverlayProps {
	isVerifying?: boolean;
	verifyingText?: string;
}

export function ScannerOverlay({
	isVerifying,
	verifyingText = "Verifying",
}: ScannerOverlayProps) {
	return (
		<>
			{/* Scanning UI Overlay - Hidden when verifying to focus on the loader */}
			{!isVerifying && (
				<div className="absolute inset-0 pointer-events-none flex items-center justify-center z-10 animate-in fade-in duration-300">
					{/* Immersive Darkened Vignette */}
					<div className="absolute inset-0 bg-black/40" />

					{/* Sharp Scanning Cutout */}
					<div className="relative h-[220px] w-[220px] rounded-2xl border border-white/30 bg-transparent shadow-[0_0_0_1000px_rgba(0,0,0,0.3)]">
						{/* Minimalist Corners */}
						<div className="absolute -top-[2px] -left-[2px] h-6 w-6 border-t-[3px] border-l-[3px] border-primary rounded-tl-xl" />
						<div className="absolute -top-[2px] -right-[2px] h-6 w-6 border-t-[3px] border-r-[3px] border-primary rounded-tr-xl" />
						<div className="absolute -bottom-[2px] -left-[2px] h-6 w-6 border-b-[3px] border-l-[3px] border-primary rounded-bl-xl" />
						<div className="absolute -bottom-[2px] -right-[2px] h-6 w-6 border-b-[3px] border-r-[3px] border-primary rounded-br-xl" />

						{/* Surgical Laser Line */}
						<div className="absolute top-0 left-1 right-1 h-[2px] bg-primary shadow-[0_0_12px_var(--color-primary)] opacity-70 animate-scan" />
					</div>
				</div>
			)}

			{/* Verifying overlay */}
			{isVerifying && (
				<div className="absolute inset-0 flex flex-col items-center justify-center bg-black/70 text-white backdrop-blur-md z-20">
					<div className="relative h-16 w-16">
						<Loader2 className="h-16 w-16 animate-spin text-primary opacity-20" />
						<QrCode className="absolute inset-0 m-auto h-8 w-8 text-primary animate-pulse" />
					</div>
					<p className="mt-4 text-sm font-bold tracking-widest uppercase">
						{verifyingText}
					</p>
					<p className="text-[10px] text-white/50 mt-1 uppercase">
						Please hold still
					</p>
				</div>
			)}
		</>
	);
}
