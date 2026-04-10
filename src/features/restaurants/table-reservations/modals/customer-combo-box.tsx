import { Combobox as ComboboxPrimitive } from "@base-ui/react";
import { useQuery } from "@tanstack/react-query";
import { ChevronsUpDown, UserPlus, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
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
import { getForCustomerFieldQueryOptions } from "@/server/api/customers";

interface CustomerComboBoxProps {
	restaurantId: string;
	value: string;
	onValueChange: (value: string) => void;
	onSelectedNameChange: (name: string) => void;
	onCreateCustomer: () => void;
	selectedCustomerName?: string;
	errorMessages?: Array<string | undefined>;
}

export function CustomerComboBox({
	restaurantId,
	value,
	onValueChange,
	onSelectedNameChange,
	onCreateCustomer,
	selectedCustomerName,
	errorMessages = [],
}: CustomerComboBoxProps) {
	const [search, setSearch] = useState("");
	const [debouncedSearch, setDebouncedSearch] = useState("");
	const triggerRef = useRef<HTMLButtonElement | null>(null);

	useEffect(() => {
		const timeoutId = window.setTimeout(() => {
			setDebouncedSearch(search.trim());
		}, 300);

		return () => {
			window.clearTimeout(timeoutId);
		};
	}, [search]);

	const { data, isFetching } = useQuery({
		...getForCustomerFieldQueryOptions(
			restaurantId,
			debouncedSearch || undefined,
		),
	});

	const customers = data?.data ?? [];
	const visibleErrors = errorMessages.filter((message): message is string =>
		Boolean(message),
	);
	const matchedCustomer = customers.find(
		(customer) => customer.public_id === value,
	);
	const displayCustomerName =
		matchedCustomer?.name ?? selectedCustomerName ?? "";
	const hasSelectedInList = Boolean(
		value && customers.some((customer) => customer.public_id === value),
	);
	const customersWithSelected =
		!hasSelectedInList && value && displayCustomerName
			? [
					{
						public_id: value,
						name: displayCustomerName,
						phone: null,
						email: null,
					},
					...customers,
				]
			: customers;

	return (
		<div className="w-full space-y-1">
			<Label htmlFor="customer-combobox">
				Customer <span className="text-destructive">*</span>
			</Label>
			<Combobox
				value={value || null}
				onValueChange={(val) => {
					const nextValue = val as string | null;
					if (nextValue === "__clear__") {
						setSearch("");
						setDebouncedSearch("");
						onValueChange("");
						onSelectedNameChange("");
						return;
					}

					if (nextValue === "__new__") {
						onCreateCustomer();
						return;
					}

					setSearch("");
					setDebouncedSearch("");
					onValueChange(nextValue ?? "");
					const nextCustomer = customersWithSelected.find(
						(customer) => customer.public_id === nextValue,
					);
					onSelectedNameChange(nextCustomer?.name ?? "");
				}}
				inputValue={search}
				onInputValueChange={(inputValue) => setSearch(inputValue)}
			>
				<ComboboxPrimitive.Trigger
					id="customer-combobox"
					ref={triggerRef}
					render={
						<Button
							type="button"
							variant="outline"
							className="w-full justify-between px-3 font-normal"
						/>
					}
				>
					{displayCustomerName ? (
						<span>{displayCustomerName}</span>
					) : (
						<span className="text-muted-foreground">Search customer...</span>
					)}
					<ChevronsUpDown className="ml-2 size-4 shrink-0 opacity-50" />
				</ComboboxPrimitive.Trigger>

				<ComboboxContent
					anchor={triggerRef}
					className="w-[var(--anchor-width)] p-1"
				>
					<ComboboxInput
						placeholder="Search customer..."
						showTrigger={false}
						className="m-1 w-full rounded-sm border shadow-none"
					/>
					<ComboboxSeparator className="mt-1.5" />
					<ComboboxList className="max-h-none overflow-visible pt-1">
						<ScrollArea className="h-56">
							{isFetching && customersWithSelected.length === 0 ? (
								<div className="p-2 text-center text-muted-foreground text-sm">
									Loading customers...
								</div>
							) : customersWithSelected.length === 0 ? (
								<div className="p-2 text-center text-muted-foreground text-sm">
									No customers found
								</div>
							) : (
								customersWithSelected.map((customer) => (
									<ComboboxItem
										key={customer.public_id}
										value={customer.public_id}
										className="py-2"
									>
										<div className="flex items-center gap-2">
											<span className="font-medium">{customer.name}</span>
											{customer.phone && (
												<span className="text-muted-foreground text-xs">
													{customer.phone}
												</span>
											)}
										</div>
									</ComboboxItem>
								))
							)}
						</ScrollArea>
						<ComboboxSeparator />
						{Boolean(value) && (
							<ComboboxItem value="__clear__">
								<X className="mr-1 size-4" />
								Clear selection
							</ComboboxItem>
						)}
						<ComboboxItem value="__new__">
							<UserPlus className="mr-1 size-4" />
							New Customer
						</ComboboxItem>
					</ComboboxList>
				</ComboboxContent>
			</Combobox>
			{visibleErrors.length > 0 && (
				<p className="text-destructive text-xs">{visibleErrors.join(", ")}</p>
			)}
		</div>
	);
}
