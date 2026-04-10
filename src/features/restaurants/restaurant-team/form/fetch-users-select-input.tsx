import { useQuery } from "@tanstack/react-query";
import { useId, useState } from "react";
import {
	Combobox,
	ComboboxContent,
	ComboboxEmpty,
	ComboboxInput,
	ComboboxItem,
	ComboboxList,
} from "@/components/ui/combobox";
import { Label } from "@/components/ui/label";
import { getAvailableUsersFn } from "@/server/api/restaurant-team/functions";

interface FetchUsersSelectInputProps {
	restaurantId: string;
	onSelect: (user: { email: string; name: string }) => void;
	disabled?: boolean;
}

export function FetchUsersSelectInput({
	restaurantId,
	onSelect,
	disabled,
}: FetchUsersSelectInputProps) {
	const [debouncedSearch, setDebouncedSearch] = useState("");
	const id = useId();

	const { data: rawData, isLoading } = useQuery({
		queryKey: ["available-users", restaurantId, debouncedSearch],
		queryFn: () =>
			getAvailableUsersFn({ data: { restaurantId, q: debouncedSearch } }),
		enabled: !disabled,
	});

	const users = rawData?.data ?? [];

	return (
		<div className="space-y-1">
			<Label htmlFor={id}>Search Member</Label>
			<Combobox
				onInputValueChange={(inputValue) => {
					const timer = setTimeout(() => {
						setDebouncedSearch(inputValue);
					}, 300);
					return () => clearTimeout(timer);
				}}
				onValueChange={(email) => {
					const user = users.find((u) => u.email === email);
					if (user) {
						onSelect({ email: user.email, name: user.name });
					}
				}}
			>
				<ComboboxInput
					id={id}
					placeholder="Search by name, email or phone..."
					disabled={disabled}
					autoComplete="off"
				/>
				<ComboboxContent>
					<ComboboxList>
						{isLoading ? (
							<div className="p-2 text-center text-muted-foreground text-sm">
								Loading users...
							</div>
						) : users.length === 0 ? (
							<ComboboxEmpty>No members found</ComboboxEmpty>
						) : (
							users.map((user) => (
								<ComboboxItem key={user.id} value={user.email}>
									<div className="flex flex-col">
										<span className="font-medium">{user.name}</span>
										<span className="text-muted-foreground text-xs">
											{user.email}{" "}
											{user.phone_number ? `• ${user.phone_number}` : ""}
										</span>
									</div>
								</ComboboxItem>
							))
						)}
					</ComboboxList>
				</ComboboxContent>
			</Combobox>
		</div>
	);
}
