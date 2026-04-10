import { Check, Copy, type LucideIcon } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import {
	InputGroup,
	InputGroupAddon,
	InputGroupButton,
	InputGroupInput,
} from "@/components/ui/input-group";
import { Label } from "@/components/ui/label";

interface CopyableFieldProps {
	label: string;
	value: string;
	icon: LucideIcon;
}

export function CopyableField({
	label,
	value,
	icon: Icon,
}: CopyableFieldProps) {
	const [copied, setCopied] = useState(false);

	const handleCopy = async () => {
		try {
			await navigator.clipboard.writeText(value);
			setCopied(true);
			toast.success(`${label} copied to clipboard`);
			setTimeout(() => setCopied(false), 2000);
		} catch {
			toast.error("Failed to copy text");
		}
	};

	return (
		<div className="space-y-2">
			<Label className="font-bold text-muted-foreground text-xs uppercase tracking-wider">
				{label}
			</Label>

			<InputGroup className="h-11 overflow-hidden rounded-xl border-border/50 bg-muted/20 transition-colors has-data-[slot=input-group-control]:focus-visible:border-primary/50">
				<InputGroupAddon className="pl-3">
					<Icon className="h-4 w-4 text-muted-foreground" />
				</InputGroupAddon>
				<InputGroupInput
					value={value}
					readOnly
					className="px-2 font-medium font-mono text-sm"
				/>
				<InputGroupAddon align="inline-end" className="pr-1">
					<InputGroupButton
						variant="ghost"
						size="icon-xs"
						className="h-8 w-8 text-muted-foreground transition-colors hover:text-primary"
						onClick={handleCopy}
					>
						{copied ? (
							<Check className="h-3.5 w-3.5 text-green-500" />
						) : (
							<Copy className="h-3.5 w-3.5" />
						)}
					</InputGroupButton>
				</InputGroupAddon>
			</InputGroup>
		</div>
	);
}
