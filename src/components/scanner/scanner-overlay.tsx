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
				<div className="fade-in pointer-events-none absolute inset-0 z-10 flex animate-in items-center justify-center duration-300">
					{/* Immersive Darkened Vignette */}
					<div className="absolute inset-0 bg-black/40" />

					{/* Sharp Scanning Cutout */}
					<div className="relative h-[220px] w-[220px] rounded-2xl border border-white/30 bg-transparent shadow-[0_0_0_1000px_rgba(0,0,0,0.3)]">
						{/* Minimalist Corners */}
						<div className="absolute -top-[2px] -left-[2px] h-6 w-6 rounded-tl-xl border-primary border-t-[3px] border-l-[3px]" />
						<div className="absolute -top-[2px] -right-[2px] h-6 w-6 rounded-tr-xl border-primary border-t-[3px] border-r-[3px]" />
						<div className="absolute -bottom-[2px] -left-[2px] h-6 w-6 rounded-bl-xl border-primary border-b-[3px] border-l-[3px]" />
						<div className="absolute -right-[2px] -bottom-[2px] h-6 w-6 rounded-br-xl border-primary border-r-[3px] border-b-[3px]" />

						{/* Surgical Laser Line */}
						<div className="absolute top-0 right-1 left-1 h-[2px] animate-scan bg-primary opacity-70 shadow-[0_0_12px_var(--color-primary)]" />
					</div>
				</div>
			)}

			{/* Verifying overlay */}
			{isVerifying && (
				<div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-black/70 text-white backdrop-blur-md">
					<div className="relative h-16 w-16">
						<Loader2 className="h-16 w-16 animate-spin text-primary opacity-20" />
						<QrCode className="absolute inset-0 m-auto h-8 w-8 animate-pulse text-primary" />
					</div>
					<p className="mt-4 font-bold text-sm uppercase tracking-widest">
						{verifyingText}
					</p>
					<p className="mt-1 text-[10px] text-white/50 uppercase">
						Please hold still
					</p>
				</div>
			)}
		</>
	);
}
