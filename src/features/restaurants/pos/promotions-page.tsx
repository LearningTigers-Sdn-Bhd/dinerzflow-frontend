import { useQuery, useSuspenseQuery } from "@tanstack/react-query";
import { Pencil, Trash2 } from "lucide-react";
import { useState } from "react";
import { ConfirmModal } from "@/components/modal/confirm-modal";
import type { ModalContentProps } from "@/components/modal/modal-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
	NativeSelect,
	NativeSelectOption,
} from "@/components/ui/native-select";
import { Switch } from "@/components/ui/switch";
import { useModal } from "@/hooks/use-modal";
import {
	posMenuQueryOptions,
	posPromotionsQueryOptions,
	useDeletePosPromotion,
	useSavePosPromotion,
} from "@/server/api/pos";
import type { PosPromotion, PosPromotionInput } from "@/server/api/pos/schema";
import { ModalForm } from "./modals/form-modal";

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const NEW: PosPromotionInput = {
	name: "",
	percent_off: "",
	enabled: true,
	pos_category_id: null,
	days: [0, 1, 2, 3, 4, 5, 6],
	starts_at: null,
	ends_at: null,
	valid_from: null,
	valid_until: null,
};

function when(promotion: PosPromotion) {
	const days =
		promotion.days.length === 7
			? "Every day"
			: promotion.days.map((day) => DAYS[day]).join(", ");
	const hours = promotion.starts_at
		? `${promotion.starts_at} to ${promotion.ends_at}`
		: "all day";
	const dates = [
		promotion.valid_from && `from ${promotion.valid_from}`,
		promotion.valid_until && `until ${promotion.valid_until}`,
	].filter(Boolean);
	return [days, hours, ...dates].join(", ");
}

function PromotionForm({
	payload: { publicId, promotion },
	close,
}: ModalContentProps<{ publicId: string; promotion?: PosPromotion }>) {
	const save = useSavePosPromotion(publicId);
	const { data: categories = [] } = useQuery(posMenuQueryOptions(publicId));
	const [values, setValues] = useState<PosPromotionInput>(promotion ?? NEW);
	const set = (patch: Partial<PosPromotionInput>) =>
		setValues({ ...values, ...patch });

	const inputs = [
		{ key: "starts_at", label: "Start time (optional)", type: "time" },
		{ key: "ends_at", label: "End time (optional)", type: "time" },
		{ key: "valid_from", label: "First day (optional)", type: "date" },
		{ key: "valid_until", label: "Last day (optional)", type: "date" },
	] as const;

	return (
		<ModalForm
			close={close}
			submitLabel="Save"
			disabled={values.days.length === 0}
			onSubmit={async () => {
				await save.mutateAsync({ id: promotion?.id, values });
				close();
			}}
		>
			<div className="grid gap-1.5">
				<Label htmlFor="pos-promotion-name">Name</Label>
				<Input
					id="pos-promotion-name"
					required
					maxLength={60}
					placeholder="Happy hour"
					value={values.name}
					onChange={(event) => set({ name: event.target.value })}
				/>
			</div>
			<div className="grid grid-cols-2 gap-4">
				<div className="grid gap-1.5">
					<Label htmlFor="pos-promotion-percent">Percent off</Label>
					<Input
						id="pos-promotion-percent"
						type="number"
						required
						min="0.01"
						max={100}
						step="0.01"
						value={values.percent_off}
						onChange={(event) => set({ percent_off: event.target.value })}
					/>
				</div>
				<div className="grid gap-1.5">
					<Label htmlFor="pos-promotion-category">Dishes</Label>
					<NativeSelect
						id="pos-promotion-category"
						className="w-full"
						value={values.pos_category_id ?? ""}
						onChange={(event) =>
							set({ pos_category_id: Number(event.target.value) || null })
						}
					>
						<NativeSelectOption value="">Whole menu</NativeSelectOption>
						{categories.map((category) => (
							<NativeSelectOption key={category.id} value={category.id}>
								{category.name}
							</NativeSelectOption>
						))}
					</NativeSelect>
				</div>
				{inputs.map(({ key, label, type }) => (
					<div key={key} className="grid gap-1.5">
						<Label htmlFor={`pos-promotion-${key}`}>{label}</Label>
						<Input
							id={`pos-promotion-${key}`}
							type={type}
							value={values[key] ?? ""}
							onChange={(event) => set({ [key]: event.target.value || null })}
						/>
					</div>
				))}
			</div>
			<fieldset className="grid gap-2">
				<legend className="mb-2 font-medium text-sm">Days</legend>
				<div className="flex flex-wrap gap-4">
					{DAYS.map((name, day) => (
						<div key={name} className="flex items-center gap-2">
							<Checkbox
								id={`pos-promotion-day-${day}`}
								checked={values.days.includes(day)}
								onCheckedChange={(checked) =>
									set({
										days: checked
											? [...values.days, day].sort()
											: values.days.filter((other) => other !== day),
									})
								}
							/>
							<Label htmlFor={`pos-promotion-day-${day}`}>{name}</Label>
						</div>
					))}
				</div>
			</fieldset>
		</ModalForm>
	);
}

export function PromotionsPage({ publicId }: { publicId: string }) {
	const { open } = useModal();
	const { data: promotions } = useSuspenseQuery(
		posPromotionsQueryOptions(publicId),
	);
	const { data: categories = [] } = useQuery(posMenuQueryOptions(publicId));
	const save = useSavePosPromotion(publicId);
	const remove = useDeletePosPromotion(publicId);

	const edit = (promotion?: PosPromotion) =>
		open({
			title: promotion ? "Edit promotion" : "New promotion",
			description: "Prices change by themselves, at the till and on QR menus.",
			Content: PromotionForm,
			payload: { publicId, promotion },
		});

	return (
		<div className="grid gap-6">
			<Button className="justify-self-end" onClick={() => edit()}>
				New promotion
			</Button>
			{promotions.length === 0 ? (
				<p className="py-12 text-center text-muted-foreground">
					No promotions yet. Add one, such as a happy hour.
				</p>
			) : (
				<ul className="divide-y rounded-xl border bg-card">
					{promotions.map((promotion) => (
						<li
							key={promotion.id}
							className="flex flex-wrap items-center gap-3 p-3 text-sm"
						>
							<div className="mr-auto">
								<p className="font-medium">
									{promotion.name} · {Number(promotion.percent_off)}% off{" "}
									{categories.find(
										(category) => category.id === promotion.pos_category_id,
									)?.name ?? "the whole menu"}
								</p>
								<p className="text-muted-foreground">{when(promotion)}</p>
							</div>
							{promotion.is_on_now && <Badge variant="success">On now</Badge>}
							<Switch
								aria-label={`${promotion.name} is in use`}
								checked={promotion.enabled}
								disabled={save.isPending}
								onCheckedChange={(enabled) =>
									save.mutate({ id: promotion.id, values: { enabled } })
								}
							/>
							<Button
								size="icon"
								variant="ghost"
								aria-label={`Edit ${promotion.name}`}
								onClick={() => edit(promotion)}
							>
								<Pencil />
							</Button>
							<Button
								size="icon"
								variant="ghost"
								aria-label={`Delete ${promotion.name}`}
								onClick={() =>
									open({
										title: `Delete ${promotion.name}?`,
										description: "Bills keep the prices they already have.",
										size: "sm",
										Content: ConfirmModal,
										payload: {
											variant: "destructive",
											confirmLabel: "Delete",
											onConfirm: () => remove.mutate(promotion.id),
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
		</div>
	);
}
