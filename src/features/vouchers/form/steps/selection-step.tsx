import { Keyboard, QrCode } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { ScannerState } from "../scan-voucher-context";

interface SelectionStepProps
	extends Pick<ScannerState, "setStep" | "variant"> {}

export function SelectionStep({ setStep, variant }: SelectionStepProps) {
	return (
		<div className="grid grid-cols-1 gap-4 px-2">
			<div className="mb-4 space-y-2 text-center">
				<h3 className="font-bold text-xl tracking-tight">Voucher Redemption</h3>
				<p className="text-muted-foreground text-sm">
					Choose how you want to verify the customer's voucher.
				</p>
			</div>

			<div
				className={
					variant === "inline"
						? "grid grid-cols-1 gap-3 lg:grid-cols-2"
						: "grid grid-cols-1 gap-3"
				}
			>
				<Button
					variant="outline"
					className="group flex h-36 flex-col gap-3 border-2 transition-all hover:border-primary hover:bg-primary/5"
					onClick={() => setStep("scan")}
				>
					<QrCode className="h-10 w-10 text-primary transition-transform group-hover:scale-110" />
					<div className="flex flex-col">
						<span className="font-bold text-base">Scan QR Code</span>
						<span className="font-normal text-muted-foreground text-xs">
							Fastest way using device camera
						</span>
					</div>
				</Button>

				<Button
					variant="outline"
					className="group flex h-36 flex-col gap-3 border-2 transition-all hover:border-primary hover:bg-primary/5"
					onClick={() => setStep("manual")}
				>
					<Keyboard className="h-10 w-10 text-primary transition-transform group-hover:scale-110" />
					<div className="flex flex-col">
						<span className="font-bold text-base">Enter Voucher Code</span>
						<span className="font-normal text-muted-foreground text-xs">
							Manually type the 8-digit code
						</span>
					</div>
				</Button>
			</div>
		</div>
	);
}
