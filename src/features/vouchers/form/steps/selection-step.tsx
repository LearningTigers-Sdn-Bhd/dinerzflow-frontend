import { Keyboard, QrCode } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { ScannerState } from "../scan-voucher-context";

interface SelectionStepProps
	extends Pick<ScannerState, "setStep" | "variant"> {}

export function SelectionStep({ setStep, variant }: SelectionStepProps) {
	return (
		<div className="grid grid-cols-1 gap-4 px-2">
			<div className="text-center space-y-2 mb-4">
				<h3 className="text-xl font-bold tracking-tight">Voucher Redemption</h3>
				<p className="text-sm text-muted-foreground">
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
					className="h-36 flex flex-col gap-3 border-2 hover:border-primary hover:bg-primary/5 transition-all group"
					onClick={() => setStep("scan")}
				>
					<QrCode className="h-10 w-10 text-primary group-hover:scale-110 transition-transform" />
					<div className="flex flex-col">
						<span className="font-bold text-base">Scan QR Code</span>
						<span className="text-xs text-muted-foreground font-normal">
							Fastest way using device camera
						</span>
					</div>
				</Button>

				<Button
					variant="outline"
					className="h-36 flex flex-col gap-3 border-2 hover:border-primary hover:bg-primary/5 transition-all group"
					onClick={() => setStep("manual")}
				>
					<Keyboard className="h-10 w-10 text-primary group-hover:scale-110 transition-transform" />
					<div className="flex flex-col">
						<span className="font-bold text-base">Enter Voucher Code</span>
						<span className="text-xs text-muted-foreground font-normal">
							Manually type the 8-digit code
						</span>
					</div>
				</Button>
			</div>
		</div>
	);
}
