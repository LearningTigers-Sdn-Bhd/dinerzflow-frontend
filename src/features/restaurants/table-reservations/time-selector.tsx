import { ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuRadioGroup,
	DropdownMenuRadioItem,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";

interface TimeSelectorProps {
	timeSlots: string[];
	selectedTime?: string;
	onTimeChange: (time: string) => void;
}

export function TimeSelector({
	timeSlots,
	selectedTime,
	onTimeChange,
}: TimeSelectorProps) {
	// Fallback to first slot for visual "active" state if none selected
	const activeTime = selectedTime || timeSlots[0];

	return (
		<div className="flex w-full">
			{/* Mobile: Dropdown View */}
			<div className="block md:hidden w-full max-w-sm mx-auto">
				<DropdownMenu>
					<DropdownMenuTrigger
						render={
							<Button
								variant="outline"
								className="w-full justify-between bg-muted/50 rounded-xl"
								disabled={timeSlots.length === 0}
							>
								<span className="flex items-center gap-2">
									<span className="text-muted-foreground text-xs uppercase font-semibold">
										Time:
									</span>
									{activeTime || "Select time"}
								</span>
								<ChevronDown className="ml-2 size-4 opacity-50" />
							</Button>
						}
					/>
					<DropdownMenuContent className="min-w-[200px]" align="center">
						<DropdownMenuRadioGroup
							value={activeTime || ""}
							onValueChange={onTimeChange}
						>
							{timeSlots.map((time) => (
								<DropdownMenuRadioItem key={time} value={time}>
									{time}
								</DropdownMenuRadioItem>
							))}
						</DropdownMenuRadioGroup>
					</DropdownMenuContent>
				</DropdownMenu>
			</div>

			{/* Tablet/Desktop: ScrollArea List View (Cleaned up) */}
			<ScrollArea className="hidden md:block w-full whitespace-nowrap bg-muted/30 rounded-xl px-1 py-1">
				<div className="flex items-center gap-1 min-w-full">
					{timeSlots.map((time) => (
						<Button
							key={time}
							variant="ghost"
							size="sm"
							onClick={() => onTimeChange(time)}
							className={cn(
								"px-4 shrink-0 flex-1 min-w-[70px] transition-colors rounded-lg",
								time === activeTime
									? "bg-rose-600 text-white shadow-sm hover:bg-rose-700 hover:text-white"
									: "text-muted-foreground hover:text-foreground",
							)}
						>
							{time}
						</Button>
					))}
				</div>
				<ScrollBar orientation="horizontal" className="hidden" />
			</ScrollArea>
		</div>
	);
}
