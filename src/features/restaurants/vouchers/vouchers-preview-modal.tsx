import { Download, Loader2, X } from "lucide-react";
import { useState } from "react";
import type { ModalContentProps } from "@/components/modal/modal-provider";
import { Button } from "@/components/ui/button";
import type { Voucher } from "@/server/api/vouchers/schema";

interface VoucherPreviewPayload {
	voucher: Voucher;
}

export function VoucherPreviewModal({
	payload,
	close,
}: ModalContentProps<VoucherPreviewPayload>) {
	const [isLoading, setIsLoading] = useState(true);
	const [hasLoadError, setHasLoadError] = useState(false);
	const imageUrl = `/api/image/vouchers/preview/${payload.voucher.public_id}`;

	const handleDownload = async () => {
		try {
			const response = await fetch(imageUrl);
			const blob = await response.blob();
			const url = window.URL.createObjectURL(blob);
			const a = document.createElement("a");
			a.href = url;
			a.download = `voucher-${payload.voucher.code || payload.voucher.public_id}.png`;
			document.body.appendChild(a);
			a.click();
			window.URL.revokeObjectURL(url);
			document.body.removeChild(a);
		} catch (error) {
			console.error("Failed to download voucher image:", error);
		}
	};

	return (
		<div className="flex flex-col items-center gap-6 py-4">
			<div className="relative aspect-[400/700] w-full max-w-[320px] overflow-hidden rounded-2xl border bg-muted shadow-lg">
				{isLoading && !hasLoadError && (
					<div className="absolute inset-0 flex items-center justify-center bg-muted/50 backdrop-blur-sm">
						<Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
					</div>
				)}
				{hasLoadError && (
					<div className="absolute inset-0 flex items-center justify-center p-4 text-center text-sm text-muted-foreground">
						Failed to load preview image.
					</div>
				)}
				<img
					src={imageUrl}
					alt={`Voucher Preview: ${payload.voucher.name}`}
					className={`h-full w-full object-cover transition-opacity duration-300 ${
						isLoading && !hasLoadError ? "opacity-0" : "opacity-100"
					}`}
					onLoad={() => {
						setIsLoading(false);
						setHasLoadError(false);
					}}
					onError={() => {
						setIsLoading(false);
						setHasLoadError(true);
					}}
				/>
			</div>

			<div className="flex w-full items-center justify-center gap-3">
				<Button variant="outline" className="flex-1" onClick={close}>
					<X className="mr-2 h-4 w-4" />
					Close
				</Button>
				<Button
					variant="default"
					className="flex-1"
					onClick={handleDownload}
					disabled={isLoading}
				>
					<Download className="mr-2 h-4 w-4" />
					Download PNG
				</Button>
			</div>
		</div>
	);
}
