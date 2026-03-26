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
			<div className="flex items-center justify-between min-h-[24px]">
				<h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground/80 flex items-center gap-2">
					<Info className="h-3.5 w-3.5" />
					Live Context: {title}
				</h4>
				<Badge
					variant="secondary"
					className="bg-green-50 text-green-700 border-green-200/50 text-[9px] font-bold uppercase tracking-tight h-5"
				>
					{isReference ? "Reference Data" : "Live Selection"}
				</Badge>
			</div>

			<div className="flex flex-col gap-4">
				<p className="text-xs text-muted-foreground/70 leading-relaxed">
					{isReference
						? "Showing active items as reference. This endpoint automatically includes all active records."
						: isMulti
							? "Select one or more items to build your bulk payload example."
							: "Select an item above to inject its identifiers into the JSON and cURL examples."}
				</p>

				<ScrollArea className="rounded-xl border border-border/50 bg-muted/30 max-h-[400px]">
					<div className="p-2 space-y-1.5">
						{items.map((item) => {
							const isSelected = selectedIds.includes(item.public_id);
							return (
								<button
									type="button"
									key={item.public_id}
									disabled={isReference}
									className={cn(
										"flex items-center w-full text-left rounded-lg border transition-all outline-none p-3 group",
										isSelected && !isReference
											? "bg-primary/5 border-primary/20 ring-1 ring-primary/10"
											: "bg-background border-transparent hover:bg-muted/50 hover:border-border/50",
										!isReference &&
											"cursor-pointer focus-visible:ring-2 focus-visible:ring-primary",
										isReference &&
											"cursor-default border-transparent bg-background/50",
									)}
									onClick={() => !isReference && onSelect(item)}
								>
									<div className="flex items-center justify-between w-full gap-4">
										<div className="flex flex-col items-start truncate space-y-1">
											<div className="flex items-center gap-2">
												<span
													className={cn(
														"text-sm font-semibold truncate transition-colors",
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
														className="h-4 px-1.5 text-[9px] font-mono bg-muted/50 border-border/50 uppercase"
													>
														{item.code}
													</Badge>
												)}
											</div>
											{item.description && (
												<p className="text-[11px] text-muted-foreground/70 line-clamp-1 font-normal">
													{item.description}
												</p>
											)}
											<span className="text-[10px] text-muted-foreground/40 font-mono tracking-tighter">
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
							<div className="py-20 text-center text-xs text-muted-foreground/50 italic">
								No items found in system.
							</div>
						)}
					</div>
				</ScrollArea>
			</div>
		</div>
	);
}
