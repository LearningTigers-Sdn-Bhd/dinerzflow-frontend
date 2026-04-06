import { formatUtcToMyt } from "@/lib/datetime";
import { cn } from "@/lib/utils";

type TimestampCellProps = {
	value: string | number | Date | null | undefined;
	className?: string;
};

export function DataTableTimestampCell({
	value,
	className,
}: TimestampCellProps) {
	if (!value) {
		return (
			<span className="text-muted-foreground italic text-xs">Not Set</span>
		);
	}

	const time = formatUtcToMyt(value, "h:mm a");
	const date = formatUtcToMyt(value, "d LLLL yyyy");

	if (!time || !date) {
		return (
			<span className="text-muted-foreground italic text-xs">Not Set</span>
		);
	}

	return (
		<div className={cn("flex flex-col leading-tight", className)}>
			<span className="font-semibold text-sm">{time}</span>
			<span className="text-xs text-muted-foreground">{date}</span>
		</div>
	);
}
