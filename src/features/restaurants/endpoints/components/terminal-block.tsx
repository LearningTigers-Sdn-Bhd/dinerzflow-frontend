import { Check, Copy, type LucideIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface TerminalBlockProps {
	title: string;
	icon: LucideIcon;
	content: string;
	onCopy: () => void;
	isCopied: boolean;
	description: string;
	variant: "json" | "curl" | "response";
	badge?: {
		text: string;
	};
	responseType?: "success" | "error";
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
	const isJson = variant === "json";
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
					COPY {isResponse ? "RESPONSE" : variant.toUpperCase()}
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
			<div
				className={cn(
					"flex-1 rounded-xl border transition-all overflow-auto min-h-[200px]",
					isJson && "bg-slate-950 border-slate-800",
					variant === "curl" && "bg-slate-900 border-slate-800",
					isResponse && "bg-slate-950 border-slate-800",
				)}
			>
				<pre
					className={cn(
						"p-6 text-xs font-mono whitespace-pre min-w-max",
						isJson && "text-slate-50",
						variant === "curl" && "text-blue-400",
						isResponse && responseType === "success" && "text-green-400",
						isResponse && responseType === "error" && "text-red-400",
					)}
				>
					{content}
				</pre>
			</div>
		</div>
	);
}
