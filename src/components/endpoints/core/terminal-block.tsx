import { cva, type VariantProps } from "class-variance-authority";
import { Check, Copy, type LucideIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const terminalContainerVariants = cva(
	"min-h-[200px] flex-1 overflow-auto rounded-xl border transition-all",
	{
		variants: {
			variant: {
				json: "border-slate-800 bg-slate-950",
				curl: "border-slate-800 bg-slate-900",
				response: "border-slate-800 bg-slate-950",
			},
		},
		defaultVariants: {
			variant: "json",
		},
	},
);

const terminalPreVariants = cva(
	"min-w-max whitespace-pre p-6 font-mono text-xs",
	{
		variants: {
			variant: {
				json: "text-slate-50",
				curl: "text-blue-400",
				response: "",
			},
			responseType: {
				success: "text-green-400",
				error: "text-red-400",
			},
		},
		defaultVariants: {
			variant: "json",
		},
	},
);

interface TerminalBlockProps
	extends VariantProps<typeof terminalContainerVariants> {
	title: string;
	icon: LucideIcon;
	content: string;
	onCopy: () => void;
	isCopied: boolean;
	description: string;
	responseType?: VariantProps<typeof terminalPreVariants>["responseType"];
	badge?: {
		text: string;
	};
}

export function TerminalBlock({
	title,
	icon: Icon,
	content,
	onCopy,
	isCopied,
	description,
	variant,
	badge,
	responseType,
}: TerminalBlockProps) {
	const isResponse = variant === "response";

	return (
		<div className="flex h-full flex-col gap-4">
			<div className="flex min-h-[24px] shrink-0 items-center justify-between">
				<h4 className="flex items-center gap-2 font-bold text-muted-foreground/80 text-xs uppercase tracking-wider">
					<Icon className="h-3.5 w-3.5" />
					{title}
				</h4>
				<Button
					variant="outline"
					size="xs"
					className="h-7 font-bold text-[10px]"
					onClick={onCopy}
				>
					{isCopied ? (
						<Check className="mr-1 h-3 w-3" />
					) : (
						<Copy className="mr-1 h-3 w-3" />
					)}
					COPY {isResponse ? "RESPONSE" : variant?.toUpperCase()}
				</Button>
			</div>
			<div className="flex shrink-0 items-center gap-2">
				<p className="text-muted-foreground/70 text-xs leading-relaxed">
					{description}
				</p>
				{badge && (
					<Badge
						variant="outline"
						className="h-4 shrink-0 font-bold text-[9px] uppercase tracking-tight opacity-80"
					>
						{badge.text}
					</Badge>
				)}
			</div>
			<div className={cn(terminalContainerVariants({ variant }))}>
				<pre className={cn(terminalPreVariants({ variant, responseType }))}>
					{content}
				</pre>
			</div>
		</div>
	);
}

export { terminalContainerVariants, terminalPreVariants };
