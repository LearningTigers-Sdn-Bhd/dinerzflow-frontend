import { useMemo } from "react";
import { ButtonGroup } from "@/components/ui/button-group";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuRadioGroup,
	DropdownMenuRadioItem,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

interface ConfigTimePickerProps {
	value: string; // HH:mm
	onValueChange: (value: string) => void;
	className?: string;
	disabled?: boolean;
}

function parse24h(value: string) {
	try {
		const [h, m] = value.split(":").map(Number);
		const period = h >= 12 ? "PM" : "AM";
		let hour = h % 12;
		if (hour === 0) hour = 12;
		return {
			hour: String(hour),
			minute: String(m).padStart(2, "0"),
			period,
		};
	} catch {
		return { hour: "12", minute: "00", period: "AM" };
	}
}

function to24h(hour: string, minute: string, period: string) {
	let h = Number(hour);
	if (period === "PM" && h < 12) h += 12;
	if (period === "AM" && h === 12) h = 0;
	return `${String(h).padStart(2, "0")}:${minute}`;
}

export function ConfigTimePicker({
	value,
	onValueChange,
	className,
	disabled,
}: ConfigTimePickerProps) {
	const { hour, minute, period } = useMemo(() => parse24h(value), [value]);

	const hours = Array.from({ length: 12 }, (_, i) => String(i + 1));
	const minutes = Array.from({ length: 60 }, (_, i) =>
		String(i).padStart(2, "0"),
	);

	const handleUpdate = (updates: {
		hour?: string;
		minute?: string;
		period?: string;
	}) => {
		const nextHour = updates.hour ?? hour;
		const nextMinute = updates.minute ?? minute;
		const nextPeriod = updates.period ?? period;
		onValueChange(to24h(nextHour, nextMinute, nextPeriod));
	};

	const triggerBaseClassName =
		"h-8 px-2.5 text-xs font-medium bg-transparent hover:bg-accent border border-input";

	return (
		<ButtonGroup className={cn("w-fit", className)}>
			{/* Hour Dropdown */}
			<DropdownMenu>
				<DropdownMenuTrigger
					className={cn(triggerBaseClassName, "min-w-[40px] rounded-l-lg")}
					disabled={disabled}
				>
					{hour}
				</DropdownMenuTrigger>
				<DropdownMenuContent className="min-w-[60px] max-h-60 overflow-y-auto">
					<DropdownMenuRadioGroup
						value={hour}
						onValueChange={(val) => handleUpdate({ hour: val })}
					>
						{hours.map((h) => (
							<DropdownMenuRadioItem key={h} value={h}>
								{h}
							</DropdownMenuRadioItem>
						))}
					</DropdownMenuRadioGroup>
				</DropdownMenuContent>
			</DropdownMenu>

			{/* Minute Dropdown */}
			<DropdownMenu>
				<DropdownMenuTrigger
					className={cn(triggerBaseClassName, "min-w-[40px] border-l-0!")}
					disabled={disabled}
				>
					{minute}
				</DropdownMenuTrigger>
				<DropdownMenuContent className="min-w-[60px] max-h-60 overflow-y-auto">
					<DropdownMenuRadioGroup
						value={minute}
						onValueChange={(val) => handleUpdate({ minute: val })}
					>
						{minutes.map((m) => (
							<DropdownMenuRadioItem key={m} value={m}>
								{m}
							</DropdownMenuRadioItem>
						))}
					</DropdownMenuRadioGroup>
				</DropdownMenuContent>
			</DropdownMenu>

			{/* Period Dropdown */}
			<DropdownMenu>
				<DropdownMenuTrigger
					className={cn(
						triggerBaseClassName,
						"min-w-[45px] border-l-0! rounded-r-lg",
					)}
					disabled={disabled}
				>
					{period}
				</DropdownMenuTrigger>
				<DropdownMenuContent className="min-w-[60px]">
					<DropdownMenuRadioGroup
						value={period}
						onValueChange={(val) => handleUpdate({ period: val })}
					>
						<DropdownMenuRadioItem value="AM">AM</DropdownMenuRadioItem>
						<DropdownMenuRadioItem value="PM">PM</DropdownMenuRadioItem>
					</DropdownMenuRadioGroup>
				</DropdownMenuContent>
			</DropdownMenu>
		</ButtonGroup>
	);
}
