import { useQuery, useSuspenseQuery } from "@tanstack/react-query";
import { ConfirmModal } from "@/components/modal/confirm-modal";
import type { ModalContentProps } from "@/components/modal/modal-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "@/components/ui/table";
import { useModal } from "@/hooks/use-modal";
import { formatToLocal } from "@/lib/datetime";
import {
	posIngredientsQueryOptions,
	posStockMovementsQueryOptions,
	useAdjustPosStock,
	useDeletePosIngredient,
	useSavePosIngredient,
} from "@/server/api/pos";
import type {
	PosIngredient,
	PosStockAdjustment,
	PosStockMovement,
} from "@/server/api/pos/schema";
import type { Restaurant } from "@/server/api/restaurants/schema";
import { type FieldConfig, FieldsModal } from "./modals/form-modal";
import { formatMoney } from "./money";

const MOVEMENT_LABEL: Record<PosStockMovement["kind"], string> = {
	purchase: "Bought",
	sale: "Sold",
	void_return: "Put back",
	waste: "Wasted",
	stock_count: "Counted",
};

const ADJUSTMENTS: {
	kind: PosStockAdjustment["kind"];
	label: string;
	fields: (unit: string) => FieldConfig[];
}[] = [
	{
		kind: "purchase",
		label: "Buy",
		fields: (unit) => [
			{ name: "quantity", label: `Quantity (${unit})`, type: "quantity" },
			{
				name: "total_cost",
				label: "Total price paid (RM)",
				type: "money",
				optional: true,
			},
		],
	},
	{
		kind: "waste",
		label: "Waste",
		fields: (unit) => [
			{ name: "quantity", label: `Quantity (${unit})`, type: "quantity" },
			{ name: "reason", label: "Reason" },
		],
	},
	{
		kind: "stock_count",
		label: "Count",
		fields: (unit) => [
			{
				name: "quantity",
				label: `Counted on the shelf (${unit})`,
				type: "quantity",
			},
			{ name: "reason", label: "Note", optional: true },
		],
	},
];

function HistoryModal({
	payload: { restaurant, ingredient },
}: ModalContentProps<{ restaurant: Restaurant; ingredient: PosIngredient }>) {
	const { data, error } = useQuery(
		posStockMovementsQueryOptions(restaurant.id, ingredient.id),
	);
	if (error) return <p className="text-destructive">{error.message}</p>;
	if (!data) return <p className="text-muted-foreground">Loading...</p>;
	if (data.length === 0) return <p>No changes yet.</p>;
	return (
		<ul className="max-h-[60vh] divide-y overflow-y-auto text-sm">
			{data.map((movement) => (
				<li key={movement.id} className="flex justify-between gap-4 py-2">
					<span>
						{MOVEMENT_LABEL[movement.kind]}
						<span className="block text-muted-foreground text-xs">
							{[
								formatToLocal(movement.created_at, restaurant.timezone),
								movement.user,
								movement.reason,
							]
								.filter(Boolean)
								.join(" · ")}
						</span>
					</span>
					<span className="tabular-nums">
						{Number(movement.quantity) > 0 && "+"}
						{Number(movement.quantity)} {ingredient.unit}
					</span>
				</li>
			))}
		</ul>
	);
}

export function StockPage({ restaurant }: { restaurant: Restaurant }) {
	const { open } = useModal();
	const { data: ingredients } = useSuspenseQuery(
		posIngredientsQueryOptions(restaurant.id),
	);
	const save = useSavePosIngredient(restaurant.id);
	const remove = useDeletePosIngredient(restaurant.id);
	const adjust = useAdjustPosStock(restaurant.id);

	const edit = (ingredient?: PosIngredient) =>
		open({
			title: ingredient ? "Edit ingredient" : "New ingredient",
			Content: FieldsModal,
			payload: {
				fields: [
					{ name: "name", label: "Name", defaultValue: ingredient?.name },
					{
						name: "unit",
						label: "Unit, the same one your recipes use",
						placeholder: "g, ml or pcs",
						defaultValue: ingredient?.unit,
					},
					{
						name: "low_stock_threshold",
						label: "Warn when stock falls to",
						type: "quantity",
						optional: true,
						defaultValue: ingredient?.low_stock_threshold
							? String(Number(ingredient.low_stock_threshold))
							: "",
					},
				],
				submitLabel: "Save",
				onSubmit: ({ name, unit, low_stock_threshold }) =>
					save.mutateAsync({
						id: ingredient?.id,
						values: { name, unit, low_stock_threshold },
					}),
			},
		});

	return (
		<div className="grid gap-6">
			<Button className="justify-self-end" onClick={() => edit()}>
				New ingredient
			</Button>
			{ingredients.length === 0 ? (
				<p className="py-12 text-center text-muted-foreground">
					Add ingredients here, then put them in the recipe of each dish. Stock
					goes down when an order goes to the kitchen.
				</p>
			) : (
				<Table>
					<TableHeader>
						<TableRow>
							<TableHead>Ingredient</TableHead>
							<TableHead className="text-right">In stock</TableHead>
							<TableHead className="text-right">Average cost</TableHead>
							<TableHead />
						</TableRow>
					</TableHeader>
					<TableBody>
						{ingredients.map((ingredient) => (
							<TableRow key={ingredient.id}>
								<TableCell>
									{ingredient.name}{" "}
									{ingredient.is_low && (
										<Badge variant="destructive">Low</Badge>
									)}
								</TableCell>
								<TableCell className="text-right tabular-nums">
									{Number(ingredient.stock)} {ingredient.unit}
								</TableCell>
								<TableCell className="text-right tabular-nums">
									RM {Number(ingredient.unit_cost)} / {ingredient.unit}
								</TableCell>
								<TableCell>
									<div className="flex flex-wrap justify-end gap-2">
										{ADJUSTMENTS.map(({ kind, label, fields }) => (
											<Button
												key={kind}
												size="sm"
												variant="outline"
												aria-label={`${label} ${ingredient.name}`}
												onClick={() =>
													open({
														title: `${label} ${ingredient.name}`,
														Content: FieldsModal,
														payload: {
															fields: fields(ingredient.unit),
															submitLabel: "Save",
															onSubmit: ({ quantity, total_cost, reason }) =>
																adjust.mutateAsync({
																	id: ingredient.id,
																	values: {
																		kind,
																		quantity,
																		reason,
																		unit_cost: total_cost
																			? (
																					Number(total_cost) / Number(quantity)
																				).toFixed(4)
																			: undefined,
																	},
																}),
														},
													})
												}
											>
												{label}
											</Button>
										))}
										<Button
											size="sm"
											variant="ghost"
											onClick={() =>
												open({
													title: `${ingredient.name} history`,
													Content: HistoryModal,
													payload: { restaurant, ingredient },
												})
											}
										>
											History
										</Button>
										<Button
											size="sm"
											variant="ghost"
											onClick={() => edit(ingredient)}
										>
											Edit
										</Button>
										<Button
											size="sm"
											variant="ghost"
											onClick={() =>
												open({
													title: `Delete ${ingredient.name}?`,
													description: `Its stock history goes too. Worth ${formatMoney(Number(ingredient.stock) * Number(ingredient.unit_cost))}.`,
													size: "sm",
													Content: ConfirmModal,
													payload: {
														variant: "destructive",
														confirmLabel: "Delete",
														onConfirm: () => remove.mutate(ingredient.id),
													},
												})
											}
										>
											Delete
										</Button>
									</div>
								</TableCell>
							</TableRow>
						))}
					</TableBody>
				</Table>
			)}
		</div>
	);
}
