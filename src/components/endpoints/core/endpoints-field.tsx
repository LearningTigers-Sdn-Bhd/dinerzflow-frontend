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
		<InputGroup className="bg-muted/20 border-border/50 shadow-none h-9 group-hover:border-border transition-all">
			<InputGroupAddon align="inline-start" className="pl-3">
				<Globe className="h-3.5 w-3.5 text-muted-foreground/60" />
			</InputGroupAddon>
			<InputGroupInput
				value={displayUrl}
				readOnly
				className="text-[11px] font-mono text-muted-foreground/80 px-2"
			/>
			<InputGroupAddon align="inline-end" className="pr-1">
				<InputGroupButton
					variant="ghost"
					size="icon-xs"
					onClick={handleCopy}
					className="h-7 w-7 hover:bg-background transition-colors"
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
