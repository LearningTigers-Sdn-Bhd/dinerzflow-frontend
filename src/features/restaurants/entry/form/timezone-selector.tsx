import { Combobox as ComboboxPrimitive } from "@base-ui/react";
import { ChevronsUpDown } from "lucide-react";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import {
	Combobox,
	ComboboxContent,
	ComboboxInput,
	ComboboxItem,
	ComboboxList,
	ComboboxSeparator,
} from "@/components/ui/combobox";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";

const COMMON_TIMEZONES = [
	"UTC",
	"Asia/Kuala_Lumpur",
	"Asia/Singapore",
	"Asia/Bangkok",
	"Asia/Jakarta",
	"Asia/Manila",
	"Asia/Tokyo",
	"Asia/Seoul",
	"Asia/Hong_Kong",
	"Asia/Shanghai",
	"Asia/Dubai",
	"Europe/London",
	"Europe/Paris",
	"Europe/Berlin",
	"America/New_York",
	"America/Chicago",
	"America/Denver",
	"America/Los_Angeles",
	"America/Toronto",
	"Australia/Sydney",
	"Australia/Perth",
	"Pacific/Auckland",
] as const;

interface TimezoneSelectorProps {
	value: string;
	onChange: (value: string) => void;
	error?: string;
}

export function TimezoneSelector({
	value,
	onChange,
	error,
}: TimezoneSelectorProps) {
	const triggerRef = useRef<HTMLButtonElement | null>(null);
	const [search, setSearch] = useState("");

	return (
		<div className="space-y-1">
			<Label htmlFor="timezone-combobox">Timezone</Label>
			<Combobox
				value={value || null}
				onValueChange={(next) => onChange((next as string) ?? "")}
				inputValue={search}
				onInputValueChange={setSearch}
			>
				<ComboboxPrimitive.Trigger
					id="timezone-combobox"
					ref={triggerRef}
					render={
						<Button
							type="button"
							variant="outline"
							className="w-full justify-between px-3 font-normal"
						/>
					}
				>
					{value ? (
						<span>{value}</span>
					) : (
						<span className="text-muted-foreground">Search timezone...</span>
					)}
					<ChevronsUpDown className="ml-2 size-4 shrink-0 opacity-50" />
				</ComboboxPrimitive.Trigger>

				<ComboboxContent
					anchor={triggerRef}
					className="w-[var(--anchor-width)] p-1"
				>
					<ComboboxInput
						placeholder="Search timezone..."
						showTrigger={false}
						className="m-1 w-full rounded-sm border shadow-none"
					/>
					<ComboboxSeparator className="mt-1.5" />
					<ComboboxList className="max-h-none overflow-visible pt-1">
						<ScrollArea className="h-56">
							{COMMON_TIMEZONES.map((timezone) => (
								<ComboboxItem key={timezone} value={timezone} className="py-2">
									{timezone}
								</ComboboxItem>
							))}
						</ScrollArea>
					</ComboboxList>
				</ComboboxContent>
			</Combobox>
			{error ? <p className="text-destructive text-xs">{error}</p> : null}
		</div>
	);
}
