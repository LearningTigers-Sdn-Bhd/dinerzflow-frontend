import { AlertTriangle } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { UniversalScanner } from "@/components/scanner";
import type { ScannerState } from "../scan-voucher-context";

interface ScanStepProps
	extends Pick<ScannerState, "isVerifying" | "scanError" | "variant"> {
	onVerify: (id: string) => Promise<void>;
	retryToken?: number;
}

const extractPublicIdFromScan = (rawText: string) => {
	const text = rawText.trim();
	if (!text) return "";

	try {
		const parsedUrl = new URL(text);
		const segment = parsedUrl.pathname.split("/").filter(Boolean).pop();
		return segment?.trim() ?? "";
	} catch {
		const sanitized = text.split(/[?#]/)[0];
		const segment = sanitized.split("/").filter(Boolean).pop();
		return segment?.trim() ?? "";
	}
};

export function ScanStep({
	isVerifying,
	scanError,
	onVerify,
	variant,
	retryToken = 0,
}: ScanStepProps) {
	const [scanKey, setScanKey] = useState(0);

	const handleScanResult = useCallback(
		async (text: string) => {
			const publicId = extractPublicIdFromScan(text);
			if (!publicId) {
				toast.error("Invalid QR Code");
				return;
			}
			await onVerify(publicId);
		},
		[onVerify],
	);

	useEffect(() => {
		if (retryToken > 0) {
			setScanKey((k) => k + 1);
		}
	}, [retryToken]);

	if (variant === "modal") {
		return (
			<UniversalScanner
				key={scanKey}
				onScan={handleScanResult}
				isVerifying={isVerifying}
				verifyingText="Verifying Voucher"
				active={!isVerifying}
				errorOverlay={
					scanError === "limit_reached" ? (
						<>
							<div className="flex h-16 w-16 items-center justify-center rounded-full bg-destructive/10 ring-1 ring-destructive/20">
								<AlertTriangle className="h-7 w-7 text-destructive" />
							</div>
							<div className="space-y-1">
								<h3 className="text-sm font-bold tracking-tight">
									Voucher Limit Reached
								</h3>
								<p className="text-xs text-muted-foreground leading-relaxed text-center px-4">
									This voucher has reached its redemption limit. Please scan
									another voucher.
								</p>
							</div>
						</>
					) : null
				}
				footer={<div />}
			/>
		);
	}

	return (
		<div className="space-y-4 p-4 sm:p-5">
			<div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(320px,1fr)_minmax(0,0.9fr)] lg:items-stretch">
				<UniversalScanner
					key={scanKey}
					onScan={handleScanResult}
					isVerifying={isVerifying}
					verifyingText="Verifying Voucher"
					active={!isVerifying}
					errorOverlay={
						scanError ? (
							<>
								<div className="flex h-16 w-16 items-center justify-center rounded-full bg-destructive/10 ring-1 ring-destructive/20">
									<AlertTriangle className="h-7 w-7 text-destructive" />
								</div>
								<div className="space-y-1">
									<h3 className="text-sm font-bold tracking-tight">
										{scanError === "limit_reached"
											? "Voucher Limit Reached"
											: "Unable to Verify Voucher"}
									</h3>
									<p className="text-xs text-muted-foreground leading-relaxed text-center px-4">
										{scanError === "limit_reached"
											? "This voucher has reached its redemption limit."
											: "We could not read this QR code. Reposition and try again."}
									</p>
								</div>
							</>
						) : null
					}
					footer={<div />}
				/>

				<div className="rounded-xl bg-muted/30 p-4 sm:p-5">
					<p className="text-sm font-semibold">Scanning Tips</p>
					<ul className="mt-3 space-y-2 text-sm text-muted-foreground">
						<li>- Align QR fully inside the scan frame.</li>
						<li>- Avoid glare and keep device steady.</li>
						<li>- Use Upload Image when camera focus is poor.</li>
					</ul>
				</div>
			</div>
		</div>
	);
}
