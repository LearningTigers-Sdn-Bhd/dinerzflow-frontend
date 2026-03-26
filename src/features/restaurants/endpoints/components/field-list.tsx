import { Info } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";

interface FieldListProps {
	payloadExample: Record<string, unknown>;
	optionalFields: string[];
	activeOptionalFields: string[];
	onToggle: (field: string) => void;
	onSelectAll: () => void;
	onUnselectAll: () => void;
}

export function FieldList({
	payloadExample,
	optionalFields,
	activeOptionalFields,
	onToggle,
	onSelectAll,
	onUnselectAll,
}: FieldListProps) {
	const formatFieldName = (field: string) => {
		const parts = field.split(".");
		const lastPart = parts[parts.length - 1];
		return lastPart
			.split("_")
			.map((word) => word.charAt(0).toUpperCase() + word.slice(1))
			.join(" ");
	};

	const allSelected = activeOptionalFields.length === optionalFields.length;

	return (
		<div className="flex flex-col gap-4">
			<div className="flex items-center justify-between min-h-[24px]">
				<h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground/80 flex items-center gap-2">
					<Info className="h-3.5 w-3.5" />
					Choose fields
				</h4>
				{optionalFields.length > 0 && (
					<Button
						variant="link"
						size="xs"
						className="h-auto p-0 text-[10px] font-bold text-primary hover:no-underline"
						onClick={allSelected ? onUnselectAll : onSelectAll}
					>
						{allSelected ? "Unselect All" : "Select All"}
					</Button>
				)}
			</div>

			<div className="flex flex-col gap-4">
				<p className="text-xs text-muted-foreground/70 leading-relaxed">
					Pick what to include in your sample JSON. Required fields are locked.
				</p>

				<ScrollArea className="rounded-xl border border-border/50 bg-muted/30 max-h-[400px]">
					<div className="grid gap-2 p-3">
						{/* Required Fields (Visual Only) */}
						{Object.keys(payloadExample)
							.filter((key) => !optionalFields.includes(key))
							.map((key) => {
								if (key === "restaurant_public_id") return null;
								return (
									<div
										key={key}
										className="flex items-center space-x-3 bg-background/50 p-3 rounded-lg border border-border/30 opacity-70"
									>
										<div className="flex items-center justify-center w-4 h-4 rounded border border-muted-foreground/30 bg-muted/50">
											<div className="w-2 h-2 rounded-sm bg-muted-foreground/50" />
										</div>
										<div className="grid gap-0.5">
											<span className="text-xs font-semibold">
												{formatFieldName(key)}
											</span>
											<p className="text-[10px] font-mono text-muted-foreground">
												key: {key}
											</p>
										</div>
										<Badge
											variant="secondary"
											className="ml-auto text-[9px] h-4 px-1 uppercase tracking-tight font-bold opacity-80"
										>
											Required
										</Badge>
									</div>
								);
							})}

						{/* Optional Fields (Selectable) */}
						{optionalFields.map((field) => (
							<button
								type="button"
								key={field}
								className={cn(
									"flex items-center w-full text-left space-x-3 p-3 rounded-lg border transition-all cursor-pointer group outline-none focus-visible:ring-2 focus-visible:ring-primary",
									activeOptionalFields.includes(field)
										? "bg-primary/5 border-primary/20 ring-1 ring-primary/10"
										: "bg-background border-border/50 hover:bg-muted/20 hover:border-border",
								)}
								onClick={() => onToggle(field)}
								aria-pressed={activeOptionalFields.includes(field)}
							>
								<Checkbox
									checked={activeOptionalFields.includes(field)}
									onCheckedChange={() => onToggle(field)}
									tabIndex={-1}
								/>
								<div className="grid gap-0.5 pointer-events-none">
									<span className="text-xs font-semibold group-hover:text-primary transition-colors">
										{formatFieldName(field)}
									</span>
									<p className="text-[10px] font-mono text-muted-foreground">
										key: {field}
									</p>
								</div>
							</button>
						))}
					</div>
				</ScrollArea>
			</div>
		</div>
	);
}
