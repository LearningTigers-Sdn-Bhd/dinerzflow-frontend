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
			<div className="flex min-h-[24px] items-center justify-between">
				<h4 className="flex items-center gap-2 font-bold text-muted-foreground/80 text-xs uppercase tracking-wider">
					<Info className="h-3.5 w-3.5" />
					Choose fields
				</h4>
				{optionalFields.length > 0 && (
					<Button
						variant="link"
						size="xs"
						className="h-auto p-0 font-bold text-[10px] text-primary hover:no-underline"
						onClick={allSelected ? onUnselectAll : onSelectAll}
					>
						{allSelected ? "Unselect All" : "Select All"}
					</Button>
				)}
			</div>

			<div className="flex flex-col gap-4">
				<p className="text-muted-foreground/70 text-xs leading-relaxed">
					Pick what to include in your sample JSON. Required fields are locked.
				</p>

				<ScrollArea className="max-h-[400px] rounded-xl border border-border/50 bg-muted/30">
					<div className="grid gap-2 p-3">
						{/* Required Fields (Visual Only) */}
						{Object.keys(payloadExample)
							.filter((key) => !optionalFields.includes(key))
							.map((key) => {
								if (key === "restaurant_public_id") return null;
								return (
									<div
										key={key}
										className="flex items-center space-x-3 rounded-lg border border-border/30 bg-background/50 p-3 opacity-70"
									>
										<div className="flex h-4 w-4 items-center justify-center rounded border border-muted-foreground/30 bg-muted/50">
											<div className="h-2 w-2 rounded-sm bg-muted-foreground/50" />
										</div>
										<div className="grid gap-0.5">
											<span className="font-semibold text-xs">
												{formatFieldName(key)}
											</span>
											<p className="font-mono text-[10px] text-muted-foreground">
												key: {key}
											</p>
										</div>
										<Badge
											variant="secondary"
											className="ml-auto h-4 px-1 font-bold text-[9px] uppercase tracking-tight opacity-80"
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
									"group flex w-full cursor-pointer items-center space-x-3 rounded-lg border p-3 text-left outline-none transition-all focus-visible:ring-2 focus-visible:ring-primary",
									activeOptionalFields.includes(field)
										? "border-primary/20 bg-primary/5 ring-1 ring-primary/10"
										: "border-border/50 bg-background hover:border-border hover:bg-muted/20",
								)}
								onClick={() => onToggle(field)}
								aria-pressed={activeOptionalFields.includes(field)}
							>
								<Checkbox
									checked={activeOptionalFields.includes(field)}
									tabIndex={-1}
								/>
								<div className="pointer-events-none grid gap-0.5">
									<span className="font-semibold text-xs transition-colors group-hover:text-primary">
										{formatFieldName(field)}
									</span>
									<p className="font-mono text-[10px] text-muted-foreground">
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
