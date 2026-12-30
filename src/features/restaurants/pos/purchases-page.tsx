import { useSuspenseQuery } from "@tanstack/react-query";
import { Pencil, Trash2, X } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { ConfirmModal } from "@/components/modal/confirm-modal";
import type { ModalContentProps } from "@/components/modal/modal-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
	NativeSelect,
	NativeSelectOption,
} from "@/components/ui/native-select";
import { useModal } from "@/hooks/use-modal";
import { formatToLocal } from "@/lib/datetime";
import {
	posIngredientsQueryOptions,
	posPurchasesQueryOptions,
	posSuppliersQueryOptions,
	useCreatePosPurchase,
	useDeletePosSupplier,
	usePosPurchaseAction,
	useSavePosSupplier,
} from "@/server/api/pos";
import type {
	PosIngredient,
	PosPurchase,
	PosSupplier,
} from "@/server/api/pos/schema";
import type { Restaurant } from "@/server/api/restaurants/schema";
import { FieldsModal, ModalForm } from "./modals/form-modal";
import { formatMoney, fromSen, toSen } from "./money";

const STATUS = {
	ordered: { label: "On the way", variant: "warning" },
	received: { label: "Received", variant: "success" },
	cancelled: { label: "Cancelled", variant: "outline" },
} as const;

type LineDraft = {
	key: string;
	ingredientId: string;
	quantity: string;
	totalCost: string;
};

const newLine = (ingredient: PosIngredient): LineDraft => ({
	key: crypto.randomUUID(),
	ingredientId: String(ingredient.id),
	quantity: "",
	totalCost: "",
});

function PurchaseForm({
	payload: { restaurantId, suppliers, ingredients },
	close,
}: ModalContentProps<{
	restaurantId: string;
	suppliers: PosSupplier[];
	ingredients: PosIngredient[];
}>) {
	const create = useCreatePosPurchase(restaurantId);
	const [supplierId, setSupplierId] = useState(String(suppliers[0].id));
	const [note, setNote] = useState("");
	const [lines, setLines] = useState<LineDraft[]>(() => {
		const low = ingredients.filter((ingredient) => ingredient.is_low);
		return (low.length > 0 ? low : ingredients.slice(0, 1)).map(newLine);
	});
	const patch = (key: string, change: Partial<LineDraft>) =>
		setLines(
			lines.map((line) => (line.key === key ? { ...line, ...change } : line)),
		);
	const unused = ingredients.filter(
		(ingredient) =>
			!lines.some((line) => line.ingredientId === String(ingredient.id)),
	);

	return (
		<ModalForm
			close={close}
			submitLabel="Save order"
			disabled={lines.length === 0}
			onSubmit={async () => {
				await create.mutateAsync({
					supplier_id: Number(supplierId),
					note,
					lines: lines.map((line) => ({
						ingredient_id: Number(line.ingredientId),
						quantity: line.quantity,
						total_cost: line.totalCost,
					})),
				});
				close();
			}}
		>
			<div className="grid max-h-[60vh] gap-4 overflow-y-auto p-1">
				<div className="grid gap-1.5">
					<Label htmlFor="pos-purchase-supplier">Supplier</Label>
					<NativeSelect
						id="pos-purchase-supplier"
						className="w-full"
						value={supplierId}
						onChange={(event) => setSupplierId(event.target.value)}
					>
						{suppliers.map((supplier) => (
							<NativeSelectOption key={supplier.id} value={supplier.id}>
								{supplier.name}
							</NativeSelectOption>
						))}
					</NativeSelect>
				</div>
				{lines.map((line) => {
					const unit = ingredients.find(
						(ingredient) => String(ingredient.id) === line.ingredientId,
					)?.unit;
					return (
						<div key={line.key} className="flex items-center gap-2">
							<NativeSelect
								aria-label="Ingredient"
								className="flex-1"
								value={line.ingredientId}
								onChange={(event) =>
									patch(line.key, { ingredientId: event.target.value })
								}
							>
								{ingredients
									.filter(
										(ingredient) =>
											String(ingredient.id) === line.ingredientId ||
											unused.includes(ingredient),
									)
									.map((ingredient) => (
										<NativeSelectOption
											key={ingredient.id}
											value={ingredient.id}
										>
											{ingredient.name}
											{ingredient.is_low && " (low)"}
										</NativeSelectOption>
									))}
							</NativeSelect>
							<Input
								aria-label={`Quantity (${unit})`}
								placeholder={unit}
								className="w-24"
								type="number"
								min="0.001"
								step="0.001"
								required
								value={line.quantity}
								onChange={(event) =>
									patch(line.key, { quantity: event.target.value })
								}
							/>
							<Input
								aria-label="Total price (RM)"
								placeholder="Total RM"
								className="w-28"
								type="number"
								min={0}
								step="0.01"
								value={line.totalCost}
								onChange={(event) =>
									patch(line.key, { totalCost: event.target.value })
								}
							/>
							<Button
								size="icon"
								variant="ghost"
								aria-label="Remove ingredient"
								onClick={() =>
									setLines(lines.filter((other) => other.key !== line.key))
								}
							>
								<X />
							</Button>
						</div>
					);
				})}
				<Button
					size="sm"
					variant="outline"
					disabled={unused.length === 0}
					onClick={() => setLines([...lines, newLine(unused[0])])}
				>
					Add ingredient
				</Button>
				<div className="grid gap-1.5">
					<Label htmlFor="pos-purchase-note">Note (optional)</Label>
					<Input
						id="pos-purchase-note"
						maxLength={500}
						value={note}
						onChange={(event) => setNote(event.target.value)}
					/>
				</div>
			</div>
		</ModalForm>
	);
}

/** The order as text, to paste into WhatsApp or an email. */
const asMessage = (restaurant: Restaurant, purchase: PosPurchase) =>
	[
		`Order ${purchase.id} from ${restaurant.name}`,
		...purchase.lines.map(
			(line) => `- ${line.name}: ${Number(line.quantity)} ${line.unit}`,
		),
		purchase.note,
	]
		.filter(Boolean)
		.join("\n");

export function PurchasesPage({ restaurant }: { restaurant: Restaurant }) {
	const { open } = useModal();
	const { data: suppliers } = useSuspenseQuery(
		posSuppliersQueryOptions(restaurant.id),
	);
	const { data: purchases } = useSuspenseQuery(
		posPurchasesQueryOptions(restaurant.id),
	);
	const { data: ingredients } = useSuspenseQuery(
		posIngredientsQueryOptions(restaurant.id),
	);
	const saveSupplier = useSavePosSupplier(restaurant.id);
	const deleteSupplier = useDeletePosSupplier(restaurant.id);
	const action = usePosPurchaseAction(restaurant.id);
	const low = ingredients.filter((ingredient) => ingredient.is_low);

	const editSupplier = (supplier?: PosSupplier) =>
		open({
			title: supplier ? "Edit supplier" : "New supplier",
			Content: FieldsModal,
			payload: {
				fields: [
					{ name: "name", label: "Name", defaultValue: supplier?.name },
					{
						name: "phone",
						label: "Phone (optional)",
						type: "tel",
						optional: true,
						defaultValue: supplier?.phone ?? "",
					},
					{
						name: "email",
						label: "Email (optional)",
						type: "email",
						optional: true,
						defaultValue: supplier?.email ?? "",
					},
				],
				submitLabel: "Save",
				onSubmit: ({ name, phone, email }) =>
					saveSupplier.mutateAsync({
						id: supplier?.id,
						values: { name, phone, email },
					}),
			},
		});

	const receive = (purchase: PosPurchase) =>
		open({
			title: `Receive order ${purchase.id}`,
			description: "Change a quantity if less or more arrived.",
			Content: FieldsModal,
			payload: {
				fields: purchase.lines.map((line) => ({
					name: String(line.id),
					label: `${line.name} (${line.unit})`,
					type: "quantity" as const,
					defaultValue: String(Number(line.quantity)),
				})),
				submitLabel: "Add to stock",
				onSubmit: (values) =>
					action.mutateAsync({
						type: "receive",
						id: purchase.id,
						lines: Object.entries(values).map(([id, quantity]) => ({
							id: Number(id),
							quantity,
						})),
					}),
			},
		});

	return (
		<div className="grid gap-8">
			{low.length > 0 && (
				<p className="rounded-lg border border-warning/40 bg-warning/20 p-3 text-sm">
					Running low: {low.map((ingredient) => ingredient.name).join(", ")}.
				</p>
			)}

			<section aria-labelledby="pos-purchases" className="grid gap-3">
				<div className="flex items-center gap-2">
					<h2 id="pos-purchases" className="mr-auto font-semibold text-lg">
						Purchase orders
					</h2>
					<Button
						disabled={suppliers.length === 0 || ingredients.length === 0}
						onClick={() =>
							open({
								title: "New purchase order",
								description:
									"Ingredients that run low are already on the list.",
								size: "lg",
								Content: PurchaseForm,
								payload: {
									restaurantId: restaurant.id,
									suppliers,
									ingredients,
								},
							})
						}
					>
						New purchase order
					</Button>
				</div>
				{purchases.length === 0 && (
					<p className="py-8 text-center text-muted-foreground">
						{suppliers.length === 0 || ingredients.length === 0
							? "Add a supplier here and ingredients in the Stock tab first."
							: "No purchase orders yet."}
					</p>
				)}
				<ul className="grid gap-3">
					{purchases.map((purchase) => (
						<li
							key={purchase.id}
							className="grid gap-3 rounded-xl border bg-card p-4 text-sm"
						>
							<div className="flex flex-wrap items-center gap-2">
								<div className="mr-auto">
									<p className="font-medium">
										Order {purchase.id} · {purchase.supplier.name}
									</p>
									<p className="text-muted-foreground">
										{[
											formatToLocal(purchase.created_at, restaurant.timezone),
											purchase.user,
											purchase.note,
										]
											.filter(Boolean)
											.join(" · ")}
									</p>
								</div>
								<Badge variant={STATUS[purchase.status].variant}>
									{STATUS[purchase.status].label}
								</Badge>
								<span className="font-semibold tabular-nums">
									{formatMoney(
										fromSen(
											purchase.lines.reduce(
												(sum, line) => sum + toSen(line.total_cost),
												0,
											),
										),
									)}
								</span>
							</div>
							<ul className="text-muted-foreground">
								{purchase.lines.map((line) => (
									<li key={line.id}>
										{line.name}: {Number(line.quantity)} {line.unit}
										{line.received_quantity !== null &&
											Number(line.received_quantity) !==
												Number(line.quantity) &&
											`, received ${Number(line.received_quantity)}`}
									</li>
								))}
							</ul>
							{purchase.status === "ordered" && (
								<div className="flex flex-wrap gap-2">
									<Button size="sm" onClick={() => receive(purchase)}>
										Receive
									</Button>
									<Button
										size="sm"
										variant="outline"
										onClick={() =>
											navigator.clipboard
												.writeText(asMessage(restaurant, purchase))
												.then(
													() => toast.success("Copied. Paste it to send."),
													() => toast.error("Could not copy"),
												)
										}
									>
										Copy for supplier
									</Button>
									<Button
										size="sm"
										variant="ghost"
										onClick={() =>
											open({
												title: `Cancel order ${purchase.id}?`,
												description: "Tell the supplier yourself.",
												size: "sm",
												Content: ConfirmModal,
												payload: {
													variant: "destructive",
													confirmLabel: "Cancel order",
													onConfirm: () =>
														action.mutate({ type: "cancel", id: purchase.id }),
												},
											})
										}
									>
										Cancel
									</Button>
								</div>
							)}
						</li>
					))}
				</ul>
			</section>

			<section aria-labelledby="pos-suppliers" className="grid gap-3">
				<div className="flex items-center gap-2">
					<h2 id="pos-suppliers" className="mr-auto font-semibold text-lg">
						Suppliers
					</h2>
					<Button variant="outline" onClick={() => editSupplier()}>
						New supplier
					</Button>
				</div>
				{suppliers.length > 0 && (
					<ul className="divide-y rounded-xl border bg-card text-sm">
						{suppliers.map((supplier) => (
							<li key={supplier.id} className="flex items-center gap-2 p-3">
								<div className="mr-auto">
									<p className="font-medium">{supplier.name}</p>
									<p className="text-muted-foreground">
										{[supplier.phone, supplier.email]
											.filter(Boolean)
											.join(" · ")}
									</p>
								</div>
								<Button
									size="icon"
									variant="ghost"
									aria-label={`Edit ${supplier.name}`}
									onClick={() => editSupplier(supplier)}
								>
									<Pencil />
								</Button>
								<Button
									size="icon"
									variant="ghost"
									aria-label={`Delete ${supplier.name}`}
									onClick={() =>
										open({
											title: `Delete ${supplier.name}?`,
											size: "sm",
											Content: ConfirmModal,
											payload: {
												variant: "destructive",
												confirmLabel: "Delete",
												onConfirm: () => deleteSupplier.mutate(supplier.id),
											},
										})
									}
								>
									<Trash2 />
								</Button>
							</li>
						))}
					</ul>
				)}
			</section>
		</div>
	);
}
