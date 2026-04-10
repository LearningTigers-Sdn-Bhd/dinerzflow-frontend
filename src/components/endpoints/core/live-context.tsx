import { Check, Info } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";

export interface LiveContextItem {
	public_id: string;
	name?: string;
	code?: string;
	description?: string | null;
}

interface LiveContextProps {
	items: LiveContextItem[];
	selectedIds: string[];
	onSelect: (item: LiveContextItem) => void;
	title: string;
	mode: "none" | "single" | "multi" | "reference";
}

export function LiveContext({
	items,
	selectedIds,
	onSelect,
	title,
	mode,
}: LiveContextProps) {
	if (mode === "none") return null;

	const isReference = mode === "reference";
	const isMulti = mode === "multi";

	return (
		<div className="flex flex-col gap-4">
			<div className="flex min-h-[24px] items-center justify-between">
				<h4 className="flex items-center gap-2 font-bold text-muted-foreground/80 text-xs uppercase tracking-wider">
					<Info className="h-3.5 w-3.5" />
					Live Context: {title}
				</h4>
				<Badge
					variant="secondary"
					className="h-5 border-green-200/50 bg-green-50 font-bold text-[9px] text-green-700 uppercase tracking-tight"
				>
					{isReference ? "Reference Data" : "Live Selection"}
				</Badge>
			</div>

			<div className="flex flex-col gap-4">
				<p className="text-muted-foreground/70 text-xs leading-relaxed">
					{isReference
						? "Showing active items as reference. This endpoint automatically includes all active records."
						: isMulti
							? "Select one or more items to build your bulk payload example."
							: "Select an item above to inject its identifiers into the JSON and cURL examples."}
				</p>

				<ScrollArea className="max-h-[400px] rounded-xl border border-border/50 bg-muted/30">
					<div className="space-y-1.5 p-2">
						{items.map((item) => {
							const isSelected = selectedIds.includes(item.public_id);
							return (
								<button
									type="button"
									key={item.public_id}
									disabled={isReference}
									className={cn(
										"group flex w-full items-center rounded-lg border p-3 text-left outline-none transition-all",
										isSelected && !isReference
											? "border-primary/20 bg-primary/5 ring-1 ring-primary/10"
											: "border-transparent bg-background hover:border-border/50 hover:bg-muted/50",
										!isReference &&
											"cursor-pointer focus-visible:ring-2 focus-visible:ring-primary",
										isReference &&
											"cursor-default border-transparent bg-background/50",
									)}
									onClick={() => !isReference && onSelect(item)}
								>
									<div className="flex w-full items-center justify-between gap-4">
										<div className="flex flex-col items-start space-y-1 truncate">
											<div className="flex items-center gap-2">
												<span
													className={cn(
														"truncate font-semibold text-sm transition-colors",
														isSelected && !isReference
															? "text-primary"
															: "text-foreground",
													)}
												>
													{item.name}
												</span>
												{item.code && (
													<Badge
														variant="outline"
														className="h-4 border-border/50 bg-muted/50 px-1.5 font-mono text-[9px] uppercase"
													>
														{item.code}
													</Badge>
												)}
											</div>
											{item.description && (
												<p className="line-clamp-1 font-normal text-[11px] text-muted-foreground/70">
													{item.description}
												</p>
											)}
											<span className="font-mono text-[10px] text-muted-foreground/40 tracking-tighter">
												ID: {item.public_id}
											</span>
										</div>

										{isMulti ? (
											<Checkbox
												checked={isSelected}
												onCheckedChange={() => onSelect(item)}
												tabIndex={-1}
												className="pointer-events-none"
											/>
										) : (
											isSelected &&
											!isReference && (
												<Check className="h-4 w-4 shrink-0 text-primary" />
											)
										)}
									</div>
								</button>
							);
						})}
						{items.length === 0 && (
							<div className="py-20 text-center text-muted-foreground/50 text-xs italic">
								No items found in system.
							</div>
						)}
					</div>
				</ScrollArea>
			</div>
		</div>
	);
}
