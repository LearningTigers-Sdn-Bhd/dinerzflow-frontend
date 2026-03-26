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
			<Label className="text-xs text-muted-foreground uppercase tracking-wider font-bold">
				{label}
			</Label>

			<InputGroup className="h-11 bg-muted/20 border-border/50 rounded-xl overflow-hidden transition-colors has-data-[slot=input-group-control]:focus-visible:border-primary/50">
				<InputGroupAddon className="pl-3">
					<Icon className="h-4 w-4 text-muted-foreground" />
				</InputGroupAddon>
				<InputGroupInput
					value={value}
					readOnly
					className="text-sm font-medium font-mono px-2"
				/>
				<InputGroupAddon align="inline-end" className="pr-1">
					<InputGroupButton
						variant="ghost"
						size="icon-xs"
						className="h-8 w-8 text-muted-foreground hover:text-primary transition-colors"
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
