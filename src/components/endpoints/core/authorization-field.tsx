import { KeyRound } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import {
	HoverCard,
	HoverCardContent,
	HoverCardTrigger,
} from "@/components/ui/hover-card";
import {
	InputGroup,
	InputGroupAddon,
	InputGroupInput,
} from "@/components/ui/input-group";

interface AuthorizationFieldProps {
	showApiKeyInfo?: boolean;
}

export function AuthorizationField({
	showApiKeyInfo = true,
}: AuthorizationFieldProps) {
	const authHeader = "Authorization: Bearer YOUR_API_KEY";

	return (
		<div className="space-y-2">
			<InputGroup className="h-9 border-border/50 bg-muted/20 shadow-none transition-all group-hover:border-border">
				<InputGroupAddon align="inline-start" className="pl-3">
					<KeyRound className="h-3.5 w-3.5 text-muted-foreground/60" />
				</InputGroupAddon>
				<InputGroupInput
					value={authHeader}
					readOnly
					className="px-2 font-mono text-[11px] text-muted-foreground/80"
				/>
				{showApiKeyInfo && (
					<InputGroupAddon align="inline-end" className="pr-1">
						<HoverCard>
							<HoverCardTrigger>
								<button
									type="button"
									className={buttonVariants({
										variant: "link",
										size: "xs",
										className: "h-auto p-0 text-xs",
									})}
								>
									Where do I get my API key?
								</button>
							</HoverCardTrigger>
							<HoverCardContent className="w-80">
								<div className="flex flex-col gap-4">
									<p className="text-sm">
										To get your API key, you must create one in the settings
										page.
									</p>
									<a
										href="/settings/api-keys"
										target="_blank"
										rel="noopener noreferrer"
										className={buttonVariants({ size: "sm" })}
									>
										Go to API Keys
									</a>
								</div>
							</HoverCardContent>
						</HoverCard>
					</InputGroupAddon>
				)}
			</InputGroup>
			<p className="pl-1 text-muted-foreground/70 text-xs italic">
				Requires a valid <code>{authHeader}</code> header.
			</p>
		</div>
	);
}
