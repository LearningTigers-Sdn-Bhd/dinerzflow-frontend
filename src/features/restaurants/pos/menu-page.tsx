import { useSuspenseQuery } from "@tanstack/react-query";
import { Pencil, Trash2 } from "lucide-react";
import { ConfirmModal } from "@/components/modal/confirm-modal";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { useModal } from "@/hooks/use-modal";
import {
	posMenuQueryOptions,
	useDeletePosCategory,
	useDeletePosItem,
	useSavePosCategory,
	useSetPosItemAvailability,
} from "@/server/api/pos";
import type { PosCategory, PosItem } from "@/server/api/pos/schema";
import { ItemForm } from "./item-form";
import { FieldsModal } from "./modals/form-modal";
import { formatMoney } from "./money";

export function MenuPage({ publicId }: { publicId: string }) {
	const { open } = useModal();
	const { data: categories } = useSuspenseQuery(posMenuQueryOptions(publicId));
	const saveCategory = useSavePosCategory(publicId);
	const deleteCategory = useDeletePosCategory(publicId);
	const deleteItem = useDeletePosItem(publicId);
	const setAvailability = useSetPosItemAvailability(publicId);

	const editCategory = (category?: PosCategory) =>
		open({
			title: category ? "Rename category" : "New category",
			Content: FieldsModal,
			payload: {
				fields: [{ name: "name", label: "Name", defaultValue: category?.name }],
				submitLabel: "Save",
				onSubmit: ({ name }) =>
					saveCategory.mutateAsync({ id: category?.id, name }),
			},
		});

	const editItem = (categoryId: number, item?: PosItem) =>
		open({
			title: item ? "Edit dish" : "New dish",
			size: "lg",
			Content: ItemForm,
			payload: { publicId, categories, categoryId, item },
		});

	const confirmDelete = (name: string, onConfirm: () => void) =>
		open({
			title: `Delete ${name}?`,
			description: "Past orders keep their own copy.",
			size: "sm",
			Content: ConfirmModal,
			payload: { variant: "destructive", confirmLabel: "Delete", onConfirm },
		});

	return (
		<div className="grid gap-6">
			<Button className="justify-self-end" onClick={() => editCategory()}>
				New category
			</Button>
			{categories.length === 0 && (
				<p className="py-12 text-center text-muted-foreground">
					Start with a category, such as Mains or Drinks.
				</p>
			)}
			{categories.map((category) => (
				<section key={category.id} className="rounded-xl border bg-card">
					<header className="flex items-center gap-2 border-b p-3">
						<h2 className="mr-auto font-semibold">{category.name}</h2>
						<Button
							size="icon"
							variant="ghost"
							aria-label={`Rename ${category.name}`}
							onClick={() => editCategory(category)}
						>
							<Pencil />
						</Button>
						<Button
							size="icon"
							variant="ghost"
							aria-label={`Delete ${category.name}`}
							disabled={category.items.length > 0}
							onClick={() =>
								confirmDelete(category.name, () =>
									deleteCategory.mutate(category.id),
								)
							}
						>
							<Trash2 />
						</Button>
						<Button variant="outline" onClick={() => editItem(category.id)}>
							Add dish
						</Button>
					</header>
					<ul className="divide-y">
						{category.items.map((item) => (
							<li key={item.id} className="flex items-center gap-3 p-3 text-sm">
								<span className="mr-auto">
									{item.name}
									{item.modifier_groups.length > 0 && (
										<span className="block text-muted-foreground text-xs">
											{item.modifier_groups.map((g) => g.name).join(", ")}
										</span>
									)}
								</span>
								<span className="tabular-nums">{formatMoney(item.price)}</span>
								<Switch
									aria-label={`${item.name} is available`}
									checked={item.is_available}
									disabled={setAvailability.isPending}
									onCheckedChange={(is_available) =>
										setAvailability.mutate({ id: item.id, is_available })
									}
								/>
								<Button
									size="icon"
									variant="ghost"
									aria-label={`Edit ${item.name}`}
									onClick={() => editItem(category.id, item)}
								>
									<Pencil />
								</Button>
								<Button
									size="icon"
									variant="ghost"
									aria-label={`Delete ${item.name}`}
									onClick={() =>
										confirmDelete(item.name, () => deleteItem.mutate(item.id))
									}
								>
									<Trash2 />
								</Button>
							</li>
						))}
					</ul>
				</section>
			))}
		</div>
	);
}
