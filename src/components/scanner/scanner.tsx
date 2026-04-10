import { ImagePlus, Loader2 } from "lucide-react";
import { type ReactNode, useId, useRef, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ScannerOverlay } from "./scanner-overlay";
import { ScannerView } from "./scanner-view";

interface UniversalScannerProps {
	onScan: (text: string) => void;
	isVerifying?: boolean;
	verifyingText?: string;
	errorOverlay?: ReactNode;
	footer?: ReactNode;
	className?: string;
	active?: boolean;
}

export function UniversalScanner({
	onScan,
	isVerifying: externalIsVerifying,
	verifyingText,
	errorOverlay,
	footer,
	className,
	active = true,
}: UniversalScannerProps) {
	// Generate a stable unique ID for the reader element
	const internalId = useId();
	const readerId = `scanner-reader-${internalId.replace(/:/g, "")}`;
	const fileInputRef = useRef<HTMLInputElement>(null);
	const [isUploading, setIsUploading] = useState(false);

	const hasError = !!errorOverlay;
	const isVerifying = externalIsVerifying || isUploading;

	const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
		const file = e.target.files?.[0];
		if (!file) return;

		setIsUploading(true);
		try {
			const { Html5Qrcode } = await import("html5-qrcode");
			// Create a temporary scanner instance just for file scanning
			// It doesn't need to be attached to the DOM if we don't need to display the image
			const tempScanner = new Html5Qrcode(readerId, { verbose: false });

			try {
				const decodedText = await tempScanner.scanFile(file, false);
				onScan(decodedText);
			} catch (err) {
				console.error("[UniversalScanner] File scan failed:", err);
				toast.error("No QR code found in this image. Please try another.");
			} finally {
				// Clean up the temporary scanner
				tempScanner.clear();
			}
		} catch (err) {
			console.error(
				"[UniversalScanner] Failed to initialize file scanner:",
				err,
			);
			toast.error("Failed to process image. Please try again.");
		} finally {
			setIsUploading(false);
			if (fileInputRef.current) fileInputRef.current.value = "";
		}
	};

	return (
		<div className={cn("space-y-6", className)}>
			<input
				type="file"
				ref={fileInputRef}
				className="hidden"
				accept="image/*"
				onChange={handleFileChange}
			/>
			<div className="relative">
				{/* Live Scanner Ready Badge - Overflowing top edge */}
				{!hasError && (
					<div className="fade-in slide-in-from-top-2 absolute -top-0 left-1/2 z-40 -translate-x-1/2 -translate-y-1/2 animate-in duration-500">
						<div className="inline-flex items-center gap-2 rounded-full bg-rose-100 px-3 py-1.5 font-bold text-[10px] text-primary uppercase tracking-wider shadow-lg ring-1 ring-primary/20">
							<span className="relative flex h-2 w-2">
								<span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-75" />
								<span className="relative inline-flex h-2 w-2 rounded-full bg-primary" />
							</span>
							Live Scanner Ready
						</div>
					</div>
				)}

				<div
					className={cn(
						"relative mx-auto overflow-hidden ring-1 ring-white/10 transition-all duration-500 ease-in-out",
						hasError
							? "min-h-[320px] w-full max-w-[360px] rounded-2xl bg-background shadow-none"
							: "aspect-square w-full max-w-[320px] rounded-3xl bg-black shadow-xl",
					)}
				>
					{/* Scanner View - Only mounted when not in error state to ensure clean transitions */}
					{!hasError && (
						<ScannerView
							id={readerId}
							onScan={onScan}
							active={active && !isVerifying}
						/>
					)}

					{/* Scanning Guides - Only show when actively scanning */}
					{!hasError && (
						<ScannerOverlay
							isVerifying={isVerifying}
							verifyingText={verifyingText}
						/>
					)}

					{/* Error Overlay - Now acts as the primary content when hasError is true */}
					{errorOverlay && (
						<div className="fade-in zoom-in-95 absolute inset-0 z-30 flex animate-in flex-col items-center justify-center gap-4 bg-background/95 px-6 text-center backdrop-blur-sm duration-300">
							{errorOverlay}
						</div>
					)}

					{/* Technical Instructions - Positioned inside the scanner at the bottom */}
					{!hasError && !isVerifying && (
						<div className="fade-in slide-in-from-bottom-2 pointer-events-none absolute right-0 bottom-6 left-0 z-20 flex animate-in justify-center px-4 delay-300 duration-700">
							<p className="text-center font-bold font-mono text-[10px] text-white/50 uppercase tracking-[0.2em] drop-shadow-sm">
								Point your camera at the QR code
							</p>
						</div>
					)}
				</div>
			</div>

			{!hasError && footer && (
				<div className="flex flex-col items-center gap-4 px-4 text-center">
					<div className="flex w-full flex-col gap-2">
						<Button
							variant="outline"
							size="sm"
							className="w-full"
							onClick={() => fileInputRef.current?.click()}
							disabled={isVerifying}
						>
							{isUploading ? (
								<Loader2 className="mr-2 h-4 w-4 animate-spin" />
							) : (
								<ImagePlus className="mr-2 h-4 w-4" />
							)}
							Upload Image
						</Button>
						{footer}
					</div>
				</div>
			)}
		</div>
	);
}
