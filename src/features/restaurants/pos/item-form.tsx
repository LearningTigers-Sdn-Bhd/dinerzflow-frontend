import { useQuery } from "@tanstack/react-query";
import { X } from "lucide-react";
import { useState } from "react";
import { NewImageUploadInput } from "@/components/image-handler/new-image-upload-input";
import type { ModalContentProps } from "@/components/modal/modal-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
	NativeSelect,
	NativeSelectOption,
} from "@/components/ui/native-select";
import { posIngredientsQueryOptions, useSavePosItem } from "@/server/api/pos";
import type { PosCategory, PosItem } from "@/server/api/pos/schema";
import { ModalForm } from "./modals/form-modal";

type OptionDraft = { key: string; name: string; price: string };
type GroupDraft = {
	key: string;
	name: string;
	min: number;
	max: number;
	options: OptionDraft[];
};

type RecipeDraft = {
	key: string;
	ingredientId: string;
	quantity: string;
	/** The key of the option that uses it, or empty when every portion does. */
	optionKey: string;
};

const newKey = () => Math.random().toString(36).slice(2);
const newOption = (): OptionDraft => ({ key: newKey(), name: "", price: "0" });

export type ItemFormPayload = {
	publicId: string;
	categories: PosCategory[];
	categoryId: number;
	item?: PosItem;
};

export function ItemForm({
	payload: { publicId, categories, categoryId, item },
	close,
}: ModalContentProps<ItemFormPayload>) {
	const save = useSavePosItem(publicId);
	const [name, setName] = useState(item?.name ?? "");
	const [price, setPrice] = useState(item ? String(item.price) : "");
	const [translations, setTranslations] = useState(item?.translations ?? {});
	const [category, setCategory] = useState(categoryId);
	const [groups, setGroups] = useState<GroupDraft[]>(() =>
		(item?.modifier_groups ?? []).map((group) => ({
			...group,
			key: newKey(),
			options: group.options.map((option) => ({
				key: newKey(),
				name: option.name,
				price: String(option.price),
			})),
		})),
	);

	const { data: ingredients = [] } = useQuery(
		posIngredientsQueryOptions(publicId),
	);
	const [image, setImage] = useState<File | null>();
	// Rows point at options by key, so renaming an option here keeps its ingredients.
	const [recipe, setRecipe] = useState<RecipeDraft[]>(() =>
		(item?.recipe ?? []).map((row) => ({
			key: newKey(),
			ingredientId: String(row.ingredient_id),
			quantity: String(Number(row.quantity)),
			optionKey:
				groups
					.find((group) => group.name === row.group)
					?.options.find((option) => option.name === row.option)?.key ?? "",
		})),
	);
	const options = groups.flatMap((group) =>
		group.options.map((option) => ({ group, option })),
	);
	const patchRecipe = (key: string, patch: Partial<RecipeDraft>) =>
		setRecipe(
			recipe.map((row) => (row.key === key ? { ...row, ...patch } : row)),
		);

	const patchGroup = (key: string, patch: Partial<GroupDraft>) =>
		setGroups(groups.map((g) => (g.key === key ? { ...g, ...patch } : g)));
	const patchOption = (
		group: GroupDraft,
		key: string,
		patch: Partial<OptionDraft>,
	) =>
		patchGroup(group.key, {
			options: group.options.map((o) =>
				o.key === key ? { ...o, ...patch } : o,
			),
		});

	return (
		<ModalForm
			close={close}
			submitLabel="Save dish"
			onSubmit={async () => {
				await save.mutateAsync({
					id: item?.id,
					image,
					values: {
						recipe: recipe.flatMap((row) => {
							const choice = options.find(
								({ option }) => option.key === row.optionKey,
							);
							// Its option was removed from the dish.
							if (row.optionKey && !choice) return [];
							return [
								{
									ingredient_id: Number(row.ingredientId),
									quantity: row.quantity,
									group: choice?.group.name ?? null,
									option: choice?.option.name ?? null,
								},
							];
						}),
						name,
						translations,
						price,
						pos_category_id: category,
						is_available: item?.is_available ?? true,
						modifier_groups: groups.map((group) => ({
							name: group.name,
							min: group.min,
							max: group.max,
							options: group.options.map((option) => ({
								name: option.name,
								price: option.price,
							})),
						})),
					},
				});
				close();
			}}
		>
			<div className="grid max-h-[60vh] gap-4 overflow-y-auto p-1">
				<div className="grid gap-1.5">
					<Label htmlFor="pos-item-name">Name</Label>
					<Input
						id="pos-item-name"
						required
						value={name}
						onChange={(event) => setName(event.target.value)}
					/>
				</div>
				<div className="grid grid-cols-2 gap-4">
					{(["ms", "zh"] as const).map((language) => (
						<div key={language} className="grid gap-1.5">
							<Label htmlFor={`pos-item-${language}`}>
								{language === "ms" ? "Malay" : "Chinese"} name (optional)
							</Label>
							<Input
								id={`pos-item-${language}`}
								lang={language}
								value={translations[language] ?? ""}
								onChange={(event) =>
									setTranslations({
										...translations,
										[language]: event.target.value,
									})
								}
							/>
						</div>
					))}
				</div>
				<div className="grid grid-cols-2 gap-4">
					<div className="grid gap-1.5">
						<Label htmlFor="pos-item-price">Price (RM)</Label>
						<Input
							id="pos-item-price"
							type="number"
							min={0}
							step="0.01"
							required
							value={price}
							onChange={(event) => setPrice(event.target.value)}
						/>
					</div>
					<div className="grid gap-1.5">
						<Label htmlFor="pos-item-category">Category</Label>
						<NativeSelect
							id="pos-item-category"
							className="w-full"
							value={category}
							onChange={(event) => setCategory(Number(event.target.value))}
						>
							{categories.map((option) => (
								<NativeSelectOption key={option.id} value={option.id}>
									{option.name}
								</NativeSelectOption>
							))}
						</NativeSelect>
					</div>
				</div>

				{groups.map((group) => (
					<fieldset
						key={group.key}
						className="grid gap-3 rounded-lg border p-3"
					>
						<legend className="px-1 font-medium">Option group</legend>
						<div className="flex items-end gap-2">
							<div className="grid flex-1 gap-1.5">
								<Label htmlFor={`${group.key}-name`}>Name, e.g. Size</Label>
								<Input
									id={`${group.key}-name`}
									required
									value={group.name}
									onChange={(event) =>
										patchGroup(group.key, { name: event.target.value })
									}
								/>
							</div>
							{(["min", "max"] as const).map((limit) => (
								<div key={limit} className="grid w-16 gap-1.5">
									<Label htmlFor={`${group.key}-${limit}`}>
										{limit === "min" ? "Min" : "Max"}
									</Label>
									<Input
										id={`${group.key}-${limit}`}
										type="number"
										required
										min={limit === "min" ? 0 : Math.max(1, group.min)}
										max={group.options.length}
										value={group[limit]}
										onChange={(event) =>
											patchGroup(group.key, {
												[limit]: Number(event.target.value),
											})
										}
									/>
								</div>
							))}
							<Button
								size="icon"
								variant="ghost"
								aria-label="Remove option group"
								onClick={() =>
									setGroups(groups.filter((g) => g.key !== group.key))
								}
							>
								<X />
							</Button>
						</div>
						{group.options.map((option) => (
							<div key={option.key} className="flex gap-2">
								<Input
									aria-label="Option name"
									placeholder="Option, e.g. Large"
									required
									value={option.name}
									onChange={(event) =>
										patchOption(group, option.key, { name: event.target.value })
									}
								/>
								<Input
									aria-label="Extra price"
									className="w-24"
									type="number"
									min={0}
									step="0.01"
									required
									value={option.price}
									onChange={(event) =>
										patchOption(group, option.key, {
											price: event.target.value,
										})
									}
								/>
								<Button
									size="icon"
									variant="ghost"
									aria-label="Remove option"
									disabled={group.options.length === 1}
									onClick={() =>
										patchGroup(group.key, {
											options: group.options.filter(
												(o) => o.key !== option.key,
											),
										})
									}
								>
									<X />
								</Button>
							</div>
						))}
						<Button
							size="sm"
							variant="outline"
							onClick={() =>
								patchGroup(group.key, {
									options: [...group.options, newOption()],
								})
							}
						>
							Add option
						</Button>
					</fieldset>
				))}
				<Button
					variant="outline"
					onClick={() =>
						setGroups([
							...groups,
							{
								key: newKey(),
								name: "",
								min: 0,
								max: 1,
								options: [newOption()],
							},
						])
					}
				>
					Add option group
				</Button>

				<fieldset className="grid gap-3 rounded-lg border p-3">
					<legend className="px-1 font-medium">
						Recipe for one portion (optional)
					</legend>
					{ingredients.length === 0 && (
						<p className="text-muted-foreground text-sm">
							Add ingredients in the Stock tab to track stock and food cost.
						</p>
					)}
					{recipe.map((row) => (
						<div key={row.key} className="flex items-center gap-2">
							<NativeSelect
								aria-label="Ingredient"
								className="flex-1"
								value={row.ingredientId}
								onChange={(event) =>
									patchRecipe(row.key, { ingredientId: event.target.value })
								}
							>
								{ingredients.map((ingredient) => (
									<NativeSelectOption key={ingredient.id} value={ingredient.id}>
										{ingredient.name} ({ingredient.unit})
									</NativeSelectOption>
								))}
							</NativeSelect>
							<Input
								aria-label="Quantity"
								className="w-24"
								type="number"
								min="0.001"
								step="0.001"
								required
								value={row.quantity}
								onChange={(event) =>
									patchRecipe(row.key, { quantity: event.target.value })
								}
							/>
							<NativeSelect
								aria-label="Used in"
								className="flex-1"
								value={row.optionKey}
								onChange={(event) =>
									patchRecipe(row.key, { optionKey: event.target.value })
								}
							>
								<NativeSelectOption value="">Every portion</NativeSelectOption>
								{options.map(({ group, option }) => (
									<NativeSelectOption key={option.key} value={option.key}>
										{group.name}: {option.name}
									</NativeSelectOption>
								))}
							</NativeSelect>
							<Button
								size="icon"
								variant="ghost"
								aria-label="Remove ingredient"
								onClick={() =>
									setRecipe(recipe.filter((r) => r.key !== row.key))
								}
							>
								<X />
							</Button>
						</div>
					))}
					{ingredients.length > 0 && (
						<Button
							size="sm"
							variant="outline"
							onClick={() =>
								setRecipe([
									...recipe,
									{
										key: newKey(),
										ingredientId: String(ingredients[0].id),
										quantity: "",
										optionKey: "",
									},
								])
							}
						>
							Add ingredient
						</Button>
					)}
				</fieldset>
				<NewImageUploadInput
					label={item?.name}
					value={
						image === undefined
							? (item?.image_url ?? undefined)
							: (image ?? undefined)
					}
					onChange={(file) =>
						setImage(file ?? (item?.image_url ? null : undefined))
					}
				/>
			</div>
		</ModalForm>
	);
}
