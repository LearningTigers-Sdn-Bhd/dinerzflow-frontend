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

interface Restaurant {
	public_id: string;
	name: string;
}

interface RestaurantSelectorProps {
	value: string;
	onValueChange: (value: string) => void;
	restaurants: Restaurant[];
	includeAll?: boolean;
	label?: string;
	className?: string;
}

export function RestaurantSelector({
	value,
	onValueChange,
	restaurants,
	includeAll = true,
	label,
	className,
}: RestaurantSelectorProps) {
	const triggerRef = useRef<HTMLButtonElement | null>(null);
	const [search, setSearch] = useState("");

	const filteredRestaurants = restaurants.filter((r) =>
		r.name.toLowerCase().includes(search.toLowerCase()),
	);

	const showEmpty =
		filteredRestaurants.length === 0 &&
		!(includeAll && "all".includes(search.toLowerCase()));

	const selectedRestaurantName =
		value === "all"
			? "All restaurants"
			: (restaurants.find((r) => r.public_id === value)?.name ??
				"Select restaurant");

	return (
		<div className={`space-y-1 ${className ?? ""}`}>
			{label && <Label htmlFor="restaurant-combobox">{label}</Label>}
			<Combobox
				value={value || null}
				onValueChange={(next) => onValueChange((next as string) ?? "")}
				inputValue={search}
				onInputValueChange={setSearch}
			>
				<ComboboxPrimitive.Trigger
					id="restaurant-combobox"
					ref={triggerRef}
					render={
						<Button
							type="button"
							variant="outline"
							className="w-[260px] justify-between px-3 font-normal"
						/>
					}
				>
					<span className="truncate">{selectedRestaurantName}</span>
					<ChevronsUpDown className="ml-2 size-4 shrink-0 opacity-50" />
				</ComboboxPrimitive.Trigger>

				<ComboboxContent
					anchor={triggerRef}
					className="p-1 w-[var(--anchor-width)]"
				>
					<ComboboxInput
						placeholder="Search restaurant..."
						showTrigger={false}
						className="m-1 rounded-sm border shadow-none w-full"
					/>
					<ComboboxSeparator className="mt-1.5" />
					<ComboboxList className="max-h-none overflow-visible pt-1">
						<ScrollArea className="h-56">
							{includeAll && "all".includes(search.toLowerCase()) && (
								<ComboboxItem value="all" className="py-2">
									All restaurants
								</ComboboxItem>
							)}
							{filteredRestaurants.map((restaurant) => (
								<ComboboxItem
									key={restaurant.public_id}
									value={restaurant.public_id}
									className="py-2"
								>
									{restaurant.name}
								</ComboboxItem>
							))}
							{showEmpty && (
								<div className="p-3 text-sm text-center text-muted-foreground">
									No restaurant found.
								</div>
							)}
						</ScrollArea>
					</ComboboxList>
				</ComboboxContent>
			</Combobox>
		</div>
	);
}
