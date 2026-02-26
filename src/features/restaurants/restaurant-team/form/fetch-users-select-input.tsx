import { useQuery } from "@tanstack/react-query";
import { useEffect, useId, useState } from "react";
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
	const [search, setSearch] = useState("");
	const [debouncedSearch, setDebouncedSearch] = useState("");
	const id = useId();

	useEffect(() => {
		const timer = setTimeout(() => {
			setDebouncedSearch(search);
		}, 300);
		return () => clearTimeout(timer);
	}, [search]);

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
				onValueChange={(val) => {
					const user = users.find((u) => u.email === val);
					if (user) {
						onSelect({ email: user.email, name: user.name });
					}
				}}
			>
				<ComboboxInput
					id={id}
					placeholder="Search by name, email or phone..."
					value={search}
					onChange={(e) => setSearch(e.target.value)}
					disabled={disabled}
					autoComplete="off"
				/>
				<ComboboxContent>
					<ComboboxList>
						{isLoading ? (
							<div className="p-2 text-sm text-muted-foreground text-center">
								Loading users...
							</div>
						) : users.length === 0 ? (
							<ComboboxEmpty>No members found</ComboboxEmpty>
						) : (
							users.map((user) => (
								<ComboboxItem key={user.id} value={user.email}>
									<div className="flex flex-col">
										<span className="font-medium">{user.name}</span>
										<span className="text-xs text-muted-foreground">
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
