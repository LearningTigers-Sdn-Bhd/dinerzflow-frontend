import { useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { type ReactNode, useRef, useState } from "react";
import { Image } from "@/components/image-handler";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useModal } from "@/hooks/use-modal";
import {
	posMenuQueryOptions,
	posOrdersQueryOptions,
	usePosOrderAction,
	useSetPosItemAvailability,
} from "@/server/api/pos";
import type {
	PosCategory,
	PosItem,
	PosModifier,
	PosOrderAction,
} from "@/server/api/pos/schema";
import { FieldsModal } from "./modals/form-modal";
import { ModifierModal } from "./modals/modifier-modal";
import { formatMoney, toSen } from "./money";

type AddDish = (
	item: PosItem,
	modifiers: PosModifier[],
	note: string,
) => Promise<unknown>;

export function MenuGrid({
	publicId,
	orderId,
	canManage,
}: {
	publicId: string;
	orderId: string;
	canManage: boolean;
}) {
	const { open } = useModal();
	const queryClient = useQueryClient();
	const [isMarking, setIsMarking] = useState(false);
	const availability = useSetPosItemAvailability(publicId);
	const { data: categories } = useSuspenseQuery(posMenuQueryOptions(publicId));
	const action = usePosOrderAction(publicId, orderId);
	// Requests without an answer, by dish. The next tap sends the same key again, unless the bill shows that it worked.
	const unanswered = useRef(new Map<string, string>());
	const isOnBill = (key: string) =>
		queryClient
			.getQueryData(posOrdersQueryOptions(publicId).queryKey)
			?.data.find((order) => order.id === orderId)
			?.applied_keys?.includes(key) ?? false;
	const addLine = async (
		line: Extract<PosOrderAction, { type: "add_line" }>,
	) => {
		const dish = JSON.stringify([orderId, line]);
		const last = unanswered.current.get(dish);
		const key = last && !isOnBill(last) ? last : crypto.randomUUID();
		unanswered.current.set(dish, key);
		try {
			await action.mutateAsync({ ...line, idempotency_key: key });
		} catch (error) {
			// The bill was loaded again after the error. When the dish is on it, only the answer got lost.
			if (!isOnBill(key)) throw error;
		}
		unanswered.current.delete(dish);
	};
	const addOpenItem = () =>
		open({
			title: "Open item",
			description: "For something that is not on the menu.",
			Content: FieldsModal,
			payload: {
				fields: [
					{ name: "name", label: "Name" },
					{ name: "price", label: "Price (RM)", type: "money" },
					{
						name: "quantity",
						label: "Quantity",
						type: "count",
						defaultValue: "1",
					},
				],
				submitLabel: "Add",
				onSubmit: ({ name, price, quantity }) =>
					addLine({
						type: "add_line",
						name,
						price,
						quantity: Number(quantity),
					}),
			},
		});

	return (
		<DishGrid
			categories={categories}
			disabled={action.isPending || availability.isPending}
			tools={
				<>
					{canManage && (
						<Button variant="outline" className="h-12" onClick={addOpenItem}>
							Open item
						</Button>
					)}
					<Button
						variant={isMarking ? "default" : "outline"}
						className="h-12"
						aria-pressed={isMarking}
						onClick={() => setIsMarking(!isMarking)}
					>
						{isMarking ? "Done" : "Sold out"}
					</Button>
				</>
			}
			onMark={
				isMarking
					? (item) =>
							availability.mutate({
								id: item.id,
								is_available: !item.is_available,
							})
					: undefined
			}
			onAdd={(item, modifiers, note) =>
				addLine({
					type: "add_line",
					item_id: item.id,
					modifiers,
					note,
				})
			}
		/>
	);
}

/** The menu to tap on. It asks for the options of a dish before it adds one. */
export function DishGrid({
	categories,
	disabled = false,
	tools,
	onMark,
	onAdd,
}: {
	categories: PosCategory[];
	disabled?: boolean;
	/** Buttons next to the search. */
	tools?: ReactNode;
	/** When set, a tap marks a dish as sold out, or back, and adds nothing. */
	onMark?: (item: PosItem) => void;
	onAdd: AddDish;
}) {
	const { open } = useModal();
	const [categoryId, setCategoryId] = useState<number | null>(null);
	const [search, setSearch] = useState("");

	const term = search.trim().toLowerCase();
	const items = categories
		.filter((category) => categoryId === null || category.id === categoryId)
		.flatMap((category) => category.items)
		.filter((item) => item.name.toLowerCase().includes(term));

	const add = (item: PosItem) => {
		if (item.modifier_groups.length === 0) {
			// The mutation already told the user what went wrong.
			onAdd(item, [], "").catch(() => undefined);
			return;
		}
		open({
			title: item.name,
			Content: ModifierModal,
			payload: {
				item,
				onAdd: (modifiers, note) => onAdd(item, modifiers, note),
			},
		});
	};

	return (
		<section aria-label="Menu" className="flex flex-col gap-3 md:min-h-0">
			<div className="flex shrink-0 gap-2">
				<Input
					type="search"
					aria-label="Search the menu"
					placeholder="Search the menu"
					className="h-12 min-w-0 flex-1 bg-background"
					value={search}
					onChange={(event) => setSearch(event.target.value)}
				/>
				{tools}
			</div>
			{onMark && (
				<p
					role="status"
					className="shrink-0 rounded-lg border border-warning/40 bg-warning/20 p-2 text-sm"
				>
					Tap a dish to mark it as sold out. Tap it again to bring it back.
				</p>
			)}
			<div className="flex shrink-0 gap-2 overflow-x-auto pb-1">
				{[{ id: null, name: "All" }, ...categories].map((category) => (
					<Button
						key={category.id ?? "all"}
						className="h-12 px-5 text-base"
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
					No dishes here. A manager can add them in POS Setup.
				</p>
			) : (
				<div className="grid auto-rows-min grid-cols-[repeat(auto-fill,minmax(9rem,1fr))] gap-3 p-1 md:overflow-y-auto">
					{items.map((item) => (
						<Button
							key={item.id}
							variant="outline"
							className="h-auto min-h-28 flex-col items-stretch justify-between gap-2 overflow-hidden whitespace-normal rounded-xl p-3 text-left text-base"
							disabled={(!item.is_available && !onMark) || disabled}
							aria-pressed={onMark ? !item.is_available : undefined}
							onClick={() => (onMark ? onMark(item) : add(item))}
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
							<span className="line-clamp-3">{item.name}</span>
							<span className="whitespace-nowrap text-muted-foreground tabular-nums">
								{item.is_available
									? formatMoney(item.current_price)
									: "Sold out"}
								{item.is_available &&
									toSen(item.current_price) < toSen(item.price) && (
										<s className="ml-1 text-sm">{formatMoney(item.price)}</s>
									)}
							</span>
						</Button>
					))}
				</div>
			)}
		</section>
	);
}
