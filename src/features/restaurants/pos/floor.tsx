import { useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useModal } from "@/hooks/use-modal";
import { posOrdersQueryOptions, useCreatePosOrder } from "@/server/api/pos";
import type { PosOrder, PosOrderInput } from "@/server/api/pos/schema";
import {
	sectionsQueryOptions,
	tablePlanningKeys,
	tablesQueryOptions,
	useCreateSectionMutation,
	useCreateTableMutation,
} from "@/server/api/table-planning";
import { FieldsModal } from "./modals/form-modal";
import { formatMoney } from "./money";
import { orderTitle } from "./order-ticket";

function OrderButton({
	order,
	onSelect,
}: {
	order: PosOrder;
	onSelect: (orderId: string) => void;
}) {
	return (
		<Button
			className="h-20 flex-col items-start justify-between p-3"
			onClick={() => onSelect(order.id)}
		>
			<span>
				{orderTitle(order)} · #{order.number}
				{order.lines.some(
					(line) => line.from_guest && line.status === "draft",
				) && <b> · New guest order</b>}
			</span>
			<span className="tabular-nums">{formatMoney(order.balance)}</span>
		</Button>
	);
}

export function Floor({
	publicId,
	canManage,
	onSelect,
}: {
	publicId: string;
	canManage: boolean;
	onSelect: (orderId: string) => void;
}) {
	const { data: orders } = useSuspenseQuery(posOrdersQueryOptions(publicId));
	const { data: sections } = useSuspenseQuery(sectionsQueryOptions(publicId));
	// An empty section id lists every table of the restaurant.
	const { data: tables } = useSuspenseQuery(tablesQueryOptions(publicId, ""));
	const createOrder = useCreatePosOrder(publicId);
	const queryClient = useQueryClient();
	const { open } = useModal();
	const createSection = useCreateSectionMutation(publicId);
	const createTable = useCreateTableMutation(publicId);
	const reload = () =>
		queryClient.invalidateQueries({ queryKey: tablePlanningKeys.all });
	const showError = (error: Error) => {
		toast.error(error.message);
		throw error;
	};

	const addSection = () =>
		open({
			title: "New section",
			Content: FieldsModal,
			payload: {
				fields: [{ name: "name", label: "Name", placeholder: "Main hall" }],
				submitLabel: "Add section",
				onSubmit: ({ name }) =>
					createSection
						.mutateAsync({ name, width: 800, height: 600 })
						.catch(showError),
			},
		});

	const addTable = (sectionId: string, count: number) =>
		open({
			title: "New table",
			Content: FieldsModal,
			payload: {
				fields: [
					{ name: "table_number", label: "Table number" },
					{
						name: "capacity",
						label: "Seats",
						type: "count",
						defaultValue: "4",
					},
				],
				submitLabel: "Add table",
				onSubmit: async ({ table_number, capacity }) => {
					await createTable
						.mutateAsync({
							sectionId,
							values: {
								table_number,
								capacity: Number(capacity),
								shape: "small",
								maintenance_status: false,
								// Side by side on the floor plan, not on top of each other.
								pos_x: 50 + (count % 5) * 140,
								pos_y: 50 + Math.floor(count / 5) * 140,
							},
						})
						.catch(showError);
					await reload();
				},
			},
		});

	const start = async (values: PosOrderInput) => {
		const order = await createOrder.mutateAsync(values).catch(() => null);
		if (order) onSelect(order.id);
	};

	const withoutTable = orders.data.filter((order) => !order.table);

	return (
		<div className="grid gap-8">
			<section className="grid gap-3" aria-label="Takeaway and walk-in">
				<div className="flex flex-wrap items-center gap-2">
					<h2 className="mr-auto font-semibold">Takeaway and walk-in</h2>
					<Button
						className="h-10"
						disabled={createOrder.isPending}
						onClick={() => start({ order_type: "takeaway" })}
					>
						New takeaway
					</Button>
					<Button
						className="h-10"
						variant="outline"
						disabled={createOrder.isPending}
						onClick={() => start({ order_type: "dine_in" })}
					>
						New walk-in
					</Button>
				</div>
				{withoutTable.length === 0 ? (
					<p className="text-muted-foreground text-sm">No open orders.</p>
				) : (
					<div className="grid grid-cols-2 gap-3 md:grid-cols-4">
						{withoutTable.map((order) => (
							<OrderButton key={order.id} order={order} onSelect={onSelect} />
						))}
					</div>
				)}
			</section>

			{sections.data.map((section) => (
				<section
					key={section.id}
					className="grid gap-3"
					aria-label={section.name}
				>
					<div className="flex items-center justify-between gap-2">
						<h2 className="font-semibold">{section.name}</h2>
						{canManage && (
							<Button
								size="sm"
								variant="ghost"
								onClick={() =>
									addTable(
										section.id,
										tables.data.filter(
											(table) => String(table.section_id) === section.id,
										).length,
									)
								}
							>
								Add table
							</Button>
						)}
					</div>
					<div className="grid grid-cols-2 gap-3 md:grid-cols-4">
						{tables.data
							// The API sends the section's public id here, although the type says number.
							.filter((table) => String(table.section_id) === section.id)
							.sort((a, b) =>
								a.table_number.localeCompare(b.table_number, undefined, {
									numeric: true,
								}),
							)
							.flatMap((table) => {
								const tableOrders = orders.data.filter(
									(order) => order.table?.id === table.id,
								);
								if (tableOrders.length > 0) {
									return tableOrders.map((order) => (
										<OrderButton
											key={order.id}
											order={order}
											onSelect={onSelect}
										/>
									));
								}
								return [
									<Button
										key={table.id}
										variant="outline"
										className="h-20 flex-col items-start justify-between p-3"
										disabled={table.maintenance_status || createOrder.isPending}
										onClick={() =>
											start({ order_type: "dine_in", table_id: table.id })
										}
									>
										<span>Table {table.table_number}</span>
										<span className="text-muted-foreground">
											{table.maintenance_status
												? "Maintenance"
												: `Seats ${table.capacity}`}
										</span>
									</Button>,
								];
							})}
					</div>
				</section>
			))}
			{canManage && (
				<Button
					variant="outline"
					className="justify-self-start"
					onClick={addSection}
				>
					Add section
				</Button>
			)}
		</div>
	);
}
