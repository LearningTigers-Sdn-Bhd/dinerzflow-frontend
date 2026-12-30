import { useSuspenseQuery } from "@tanstack/react-query";
import { ImageOff, Pencil, Trash2 } from "lucide-react";
import { type ChangeEvent, useRef } from "react";
import { toast } from "sonner";
import { Image } from "@/components/image-handler";
import { ConfirmModal } from "@/components/modal/confirm-modal";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { useModal } from "@/hooks/use-modal";
import {
	posMenuQueryOptions,
	useDeletePosCategory,
	useDeletePosItem,
	useImportPosMenu,
	useSavePosCategory,
	useSetPosItemAvailability,
} from "@/server/api/pos";
import type { PosCategory, PosItem } from "@/server/api/pos/schema";
import { downloadCsv } from "./csv";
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

	const importMenu = useImportPosMenu(publicId);
	const fileInput = useRef<HTMLInputElement>(null);

	// The same columns go in and out, so an empty menu downloads as a template.
	const exportMenu = () =>
		downloadCsv("menu", [
			[
				"Category",
				"Name",
				"Price",
				"Station",
				"Name (Malay)",
				"Name (Chinese)",
				"Available",
			],
			...categories.flatMap((category) =>
				category.items.map((item) => [
					category.name,
					item.name,
					item.price,
					category.station ?? "",
					item.translations.ms ?? "",
					item.translations.zh ?? "",
					item.is_available ? "Yes" : "No",
				]),
			),
		]);

	const importFile = async (event: ChangeEvent<HTMLInputElement>) => {
		const input = event.currentTarget;
		const file = input.files?.[0];
		if (!file) return;
		const csv = await file.text();
		// Lets the same file be chosen again after a fix.
		input.value = "";
		importMenu.mutate(csv, {
			onSuccess: ({ created, updated }) =>
				toast.success(`${created} dishes added, ${updated} updated`),
		});
	};

	const editCategory = (category?: PosCategory) =>
		open({
			title: category ? "Edit category" : "New category",
			Content: FieldsModal,
			payload: {
				fields: [
					{ name: "name", label: "Name", defaultValue: category?.name },
					{
						name: "station",
						label: "Kitchen station (optional)",
						placeholder: "Bar",
						optional: true,
						defaultValue: category?.station ?? "",
					},
					{
						name: "starts_at",
						label: "On the QR menu from (optional)",
						type: "time",
						optional: true,
						defaultValue: category?.starts_at ?? "",
					},
					{
						name: "ends_at",
						label: "On the QR menu until (optional)",
						type: "time",
						optional: true,
						defaultValue: category?.ends_at ?? "",
					},
					{
						name: "ms",
						label: "Malay name (optional)",
						optional: true,
						defaultValue: category?.translations.ms,
					},
					{
						name: "zh",
						label: "Chinese name (optional)",
						optional: true,
						defaultValue: category?.translations.zh,
					},
				],
				submitLabel: "Save",
				onSubmit: ({ ms, zh, name, station, starts_at, ends_at }) =>
					saveCategory.mutateAsync({
						id: category?.id,
						values: {
							name,
							station,
							starts_at,
							ends_at,
							translations: { ms, zh },
						},
					}),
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
			<div className="flex flex-wrap justify-end gap-2">
				<Button variant="outline" onClick={exportMenu}>
					Download menu
				</Button>
				<Button
					variant="outline"
					disabled={importMenu.isPending}
					onClick={() => fileInput.current?.click()}
				>
					{importMenu.isPending ? "Importing..." : "Import menu"}
				</Button>
				<input
					ref={fileInput}
					type="file"
					accept=".csv,text/csv"
					hidden
					aria-label="Menu file"
					onChange={importFile}
				/>
				<Button onClick={() => editCategory()}>New category</Button>
			</div>
			{categories.length === 0 && (
				<p className="py-12 text-center text-muted-foreground">
					Start with a category, such as Mains or Drinks.
				</p>
			)}
			{categories.map((category) => (
				<section key={category.id} className="rounded-xl border bg-card">
					<header className="flex items-center gap-2 border-b p-3">
						<h2 className="mr-auto font-semibold">
							{category.name}
							<span className="font-normal text-muted-foreground text-sm">
								{category.station && ` · ${category.station}`}
								{category.starts_at &&
									` · QR ${category.starts_at} to ${category.ends_at}`}
							</span>
						</h2>
						<Button
							size="icon"
							variant="ghost"
							aria-label={`Edit ${category.name}`}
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
								{item.image_url ? (
									<Image
										src={item.image_url}
										alt=""
										width={48}
										height={48}
										className="size-12 shrink-0 rounded-md object-cover"
									/>
								) : (
									<span
										aria-hidden
										className="grid size-12 shrink-0 place-items-center rounded-md bg-muted text-muted-foreground"
									>
										<ImageOff className="size-4" />
									</span>
								)}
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
