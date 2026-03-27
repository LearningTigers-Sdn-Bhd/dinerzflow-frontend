import { cva, type VariantProps } from "class-variance-authority";
import { Check, Copy, type LucideIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const terminalContainerVariants = cva(
	"flex-1 rounded-xl border transition-all overflow-auto min-h-[200px]",
	{
		variants: {
			variant: {
				json: "bg-slate-950 border-slate-800",
				curl: "bg-slate-900 border-slate-800",
				response: "bg-slate-950 border-slate-800",
			},
		},
		defaultVariants: {
			variant: "json",
		},
	},
);

const terminalPreVariants = cva(
	"p-6 text-xs font-mono whitespace-pre min-w-max",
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
		<div className="flex flex-col gap-4 h-full">
			<div className="flex items-center justify-between min-h-[24px] shrink-0">
				<h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground/80 flex items-center gap-2">
					<Icon className="h-3.5 w-3.5" />
					{title}
				</h4>
				<Button
					variant="outline"
					size="xs"
					className="h-7 text-[10px] font-bold"
					onClick={onCopy}
				>
					{isCopied ? (
						<Check className="h-3 w-3 mr-1" />
					) : (
						<Copy className="h-3 w-3 mr-1" />
					)}
					COPY {isResponse ? "RESPONSE" : variant?.toUpperCase()}
				</Button>
			</div>
			<div className="flex items-center gap-2 shrink-0">
				<p className="text-xs text-muted-foreground/70 leading-relaxed">
					{description}
				</p>
				{badge && (
					<Badge
						variant="outline"
						className="text-[9px] h-4 uppercase tracking-tight font-bold opacity-80 shrink-0"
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
