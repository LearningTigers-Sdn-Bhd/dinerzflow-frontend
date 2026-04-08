import { Loader2 } from "lucide-react";
import {
	InputOTP,
	InputOTPGroup,
	InputOTPSeparator,
	InputOTPSlot,
} from "@/components/ui/input-otp";
import { Label } from "@/components/ui/label";
import type { ScannerState } from "../scan-voucher-context";

interface ManualStepProps extends Pick<ScannerState, "isVerifying"> {
	onVerify: (id: string) => Promise<void>;
}

export function ManualStep({ isVerifying, onVerify }: ManualStepProps) {
	return (
		<div className="space-y-8 flex flex-col items-center py-4">
			<div className="text-center space-y-2">
				<Label className="text-base font-bold">Enter 8-Digit Code</Label>
				<p className="text-xs text-muted-foreground">
					The code can be found on the customer's device.
				</p>
			</div>

			<div className="flex flex-col items-center gap-6">
				<InputOTP
					maxLength={8}
					autoFocus
					disabled={isVerifying}
					onComplete={onVerify}
				>
					<div className="flex items-center gap-2">
						<InputOTPGroup>
							<InputOTPSlot index={0} />
							<InputOTPSlot index={1} />
							<InputOTPSlot index={2} />
							<InputOTPSlot index={3} />
						</InputOTPGroup>
						<InputOTPSeparator />
						<InputOTPGroup>
							<InputOTPSlot index={4} />
							<InputOTPSlot index={5} />
							<InputOTPSlot index={6} />
							<InputOTPSlot index={7} />
						</InputOTPGroup>
					</div>
				</InputOTP>

				{isVerifying && (
					<div className="flex items-center gap-2 text-primary animate-pulse">
						<Loader2 className="h-4 w-4 animate-spin" />
						<span className="text-sm font-medium">Verifying code...</span>
					</div>
				)}
			</div>
		</div>
	);
}
