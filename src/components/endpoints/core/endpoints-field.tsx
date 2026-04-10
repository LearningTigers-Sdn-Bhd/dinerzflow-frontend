import { Check, Copy, Globe } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import {
	InputGroup,
	InputGroupAddon,
	InputGroupButton,
	InputGroupInput,
} from "@/components/ui/input-group";

interface EndpointsFieldProps {
	url: string;
	restaurantId?: string;
}

export function EndpointsField({ url, restaurantId }: EndpointsFieldProps) {
	const [copied, setCopied] = useState(false);

	const displayUrl = restaurantId
		? url.replace(":restaurant_id", restaurantId)
		: url;

	const handleCopy = () => {
		navigator.clipboard.writeText(displayUrl);
		setCopied(true);
		toast.success("URL copied to clipboard");
		setTimeout(() => setCopied(false), 2000);
	};

	return (
		<InputGroup className="h-9 border-border/50 bg-muted/20 shadow-none transition-all group-hover:border-border">
			<InputGroupAddon align="inline-start" className="pl-3">
				<Globe className="h-3.5 w-3.5 text-muted-foreground/60" />
			</InputGroupAddon>
			<InputGroupInput
				value={displayUrl}
				readOnly
				className="px-2 font-mono text-[11px] text-muted-foreground/80"
			/>
			<InputGroupAddon align="inline-end" className="pr-1">
				<InputGroupButton
					variant="ghost"
					size="icon-xs"
					onClick={handleCopy}
					className="h-7 w-7 transition-colors hover:bg-background"
				>
					{copied ? (
						<Check className="h-3.5 w-3.5 text-green-600" />
					) : (
						<Copy className="h-3.5 w-3.5" />
					)}
				</InputGroupButton>
			</InputGroupAddon>
		</InputGroup>
	);
}
