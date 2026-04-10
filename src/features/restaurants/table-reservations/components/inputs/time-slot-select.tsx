import { Select } from "@base-ui/react/select";
import { Check, ChevronDown, ChevronUp } from "lucide-react";
import { cn } from "@/lib/utils";

interface TimeSlotSelectProps {
	value: string;
	onValueChange: (value: string) => void;
	slots: string[];
	placeholder?: string;
	className?: string;
	disabled?: boolean;
	error?: boolean;
}

export function TimeSlotSelect({
	value,
	onValueChange,
	slots,
	placeholder = "Select time",
	className,
	disabled,
	error,
}: TimeSlotSelectProps) {
	return (
		<Select.Root
			value={value}
			onValueChange={(val) => onValueChange(val ?? "")}
			disabled={disabled}
		>
			<Select.Trigger
				className={cn(
					"flex h-9 w-full items-center justify-between rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring disabled:cursor-not-allowed disabled:opacity-50",
					error && "border-destructive focus:ring-destructive",
					className,
				)}
			>
				<Select.Value placeholder={placeholder} />
				<Select.Icon>
					<ChevronDown className="h-4 w-4 opacity-50" />
				</Select.Icon>
			</Select.Trigger>
			<Select.Portal>
				<Select.Positioner
					sideOffset={4}
					className="z-50 min-w-(--anchor-width)"
				>
					<Select.Popup className="overflow-hidden rounded-md border bg-popover text-popover-foreground shadow-md transition-opacity duration-100 data-ending-style:opacity-0 data-starting-style:opacity-0">
						<Select.ScrollUpArrow className="flex h-6.25 cursor-default items-center justify-center bg-popover">
							<ChevronUp className="h-4 w-4" />
						</Select.ScrollUpArrow>
						<Select.List className="max-h-60 overflow-y-auto p-1">
							{slots.map((slot) => (
								<Select.Item
									key={slot}
									value={slot}
									className="relative flex w-full cursor-default select-none items-center rounded-sm py-1.5 pr-2 pl-8 text-sm outline-none data-disabled:pointer-events-none data-highlighted:bg-accent data-highlighted:text-accent-foreground data-disabled:opacity-50"
								>
									<Select.ItemIndicator className="absolute left-2 flex h-3.5 w-3.5 items-center justify-center">
										<Check className="h-4 w-4" />
									</Select.ItemIndicator>
									<Select.ItemText>{slot}</Select.ItemText>
								</Select.Item>
							))}
						</Select.List>
						<Select.ScrollDownArrow className="flex h-6.25 cursor-default items-center justify-center bg-popover">
							<ChevronDown className="h-4 w-4" />
						</Select.ScrollDownArrow>
					</Select.Popup>
				</Select.Positioner>
			</Select.Portal>
		</Select.Root>
	);
}
