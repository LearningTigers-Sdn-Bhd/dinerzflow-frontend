import { formatUtcToMyt } from "@/lib/datetime";
import { cn } from "@/lib/utils";

type TimestampCellProps = {
	value: string | number | Date | null | undefined;
	className?: string;
	emptyLabel?: string;
	invalidLabel?: string;
};

export function DataTableTimestampCell({
	value,
	className,
	emptyLabel = "Not Set",
	invalidLabel = "Not Set",
}: TimestampCellProps) {
	if (!value) {
		return (
			<span className="text-muted-foreground italic text-xs">{emptyLabel}</span>
		);
	}

	const time = formatUtcToMyt(value, "h:mm a");
	const date = formatUtcToMyt(value, "d LLLL yyyy");

	if (!time || !date) {
		return (
			<span className="text-muted-foreground italic text-xs">
				{invalidLabel}
			</span>
		);
	}

	return (
		<div className={cn("flex flex-col leading-tight", className)}>
			<span className="font-semibold text-sm">{time}</span>
			<span className="text-xs text-muted-foreground">{date}</span>
		</div>
	);
}
