import type { Html5Qrcode } from "html5-qrcode";
import { useEffect, useRef } from "react";

interface ScannerViewProps {
	id: string;
	onScan: (text: string) => void;
	fps?: number;
	qrbox?: number | { width: number; height: number };
	aspectRatio?: number;
	active?: boolean;
}

export function ScannerView({
	id,
	onScan,
	fps = 10,
	qrbox,
	aspectRatio = 1,
	active = true,
}: ScannerViewProps) {
	const scannerRef = useRef<Html5Qrcode | null>(null);

	useEffect(() => {
		if (!active) return;

		let isMounted = true;
		let localScanner: Html5Qrcode | null = null;

		const initScanner = async () => {
			try {
				const { Html5Qrcode } = await import("html5-qrcode");
				if (!isMounted) return;

				localScanner = new Html5Qrcode(id);
				scannerRef.current = localScanner;

				await localScanner.start(
					{ facingMode: "environment" },
					{
						fps,
						qrbox,
						aspectRatio,
					},
					(decodedText: string) => {
						onScan(decodedText);
					},
					() => {},
				);
			} catch (err) {
				console.error("[ScannerView] Failed to start scanner", err);
			}
		};

		initScanner();

		return () => {
			isMounted = false;
			if (localScanner?.isScanning) {
				localScanner
					.stop()
					.catch((e: unknown) =>
						console.warn("[ScannerView] Cleanup failed", e),
					);
			}
		};
	}, [id, onScan, fps, qrbox, aspectRatio, active]);

	return <div id={id} className="universal-scanner-container h-full w-full" />;
}
