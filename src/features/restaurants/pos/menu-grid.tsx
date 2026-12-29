import { useSuspenseQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Image } from "@/components/image-handler";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useModal } from "@/hooks/use-modal";
import { posMenuQueryOptions, usePosOrderAction } from "@/server/api/pos";
import type { PosItem } from "@/server/api/pos/schema";
import { ModifierModal } from "./modals/modifier-modal";
import { formatMoney } from "./money";

export function MenuGrid({
	publicId,
	orderId,
}: {
	publicId: string;
	orderId: string;
}) {
	const { open } = useModal();
	const { data: categories } = useSuspenseQuery(posMenuQueryOptions(publicId));
	const action = usePosOrderAction(publicId, orderId);
	const [categoryId, setCategoryId] = useState<number | null>(null);
	const [search, setSearch] = useState("");

	const term = search.trim().toLowerCase();
	const items = categories
		.filter((category) => categoryId === null || category.id === categoryId)
		.flatMap((category) => category.items)
		.filter((item) => item.name.toLowerCase().includes(term));

	const add = (item: PosItem) => {
		if (item.modifier_groups.length === 0) {
			action.mutate({ type: "add_line", item_id: item.id });
			return;
		}
		open({
			title: item.name,
			Content: ModifierModal,
			payload: {
				item,
				onAdd: (modifiers, note) =>
					action.mutateAsync({
						type: "add_line",
						item_id: item.id,
						modifiers,
						note,
					}),
			},
		});
	};

	return (
		<section aria-label="Menu" className="flex flex-col gap-4">
			<Input
				type="search"
				aria-label="Search the menu"
				placeholder="Search the menu"
				className="h-11"
				value={search}
				onChange={(event) => setSearch(event.target.value)}
			/>
			<div className="flex gap-2 overflow-x-auto pb-1">
				{[{ id: null, name: "All" }, ...categories].map((category) => (
					<Button
						key={category.id ?? "all"}
						className="h-10"
						variant={categoryId === category.id ? "default" : "outline"}
						aria-pressed={categoryId === category.id}
						onClick={() => setCategoryId(category.id)}
					>
						{category.name}
					</Button>
				))}
			</div>
			{items.length === 0 ? (
				<p className="py-12 text-center text-muted-foreground text-sm">
					No dishes here. A manager can add them in the Menu tab.
				</p>
			) : (
				<div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
					{items.map((item) => (
						<Button
							key={item.id}
							variant="outline"
							className="h-auto min-h-24 flex-col items-stretch justify-between gap-2 overflow-hidden whitespace-normal p-3 text-left"
							disabled={!item.is_available || action.isPending}
							onClick={() => add(item)}
						>
							{item.image_url && (
								<Image
									src={item.image_url}
									alt=""
									layout="fullWidth"
									height={96}
									className="rounded-md object-cover"
								/>
							)}
							<span className="line-clamp-2">{item.name}</span>
							<span className="text-muted-foreground tabular-nums">
								{item.is_available ? formatMoney(item.price) : "Sold out"}
							</span>
						</Button>
					))}
				</div>
			)}
		</section>
	);
}
