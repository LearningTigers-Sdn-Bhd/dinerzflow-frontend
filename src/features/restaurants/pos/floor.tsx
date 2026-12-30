import { useQuery, useSuspenseQuery } from "@tanstack/react-query";
import { Clock, Users } from "lucide-react";
import { useRef } from "react";
import type { ModalContentProps } from "@/components/modal/modal-provider";
import { Button } from "@/components/ui/button";
import { useModal } from "@/hooks/use-modal";
import { formatToLocal } from "@/lib/datetime";
import { cn } from "@/lib/utils";
import {
	posOrdersQueryOptions,
	posReservationsQueryOptions,
	useCreatePosOrder,
} from "@/server/api/pos";
import type {
	PosOrder,
	PosOrderInput,
	PosReservation,
} from "@/server/api/pos/schema";
import {
	sectionsQueryOptions,
	tablesQueryOptions,
} from "@/server/api/table-planning";
import { formatMoney } from "./money";
import { type OrderState, orderState } from "./order-state";
import { orderTitle } from "./order-ticket";
import { minutesSince, useNow } from "./use-now";

const STATES: Record<OrderState, { label: string; tile: string; dot: string }> =
	{
		guest: {
			label: "New guest order",
			tile: "border-primary bg-primary/10 hover:bg-primary/20",
			dot: "animate-pulse bg-primary",
		},
		ready: {
			label: "Food ready",
			tile: "border-success bg-success/15 hover:bg-success/25",
			dot: "bg-success",
		},
		unsent: {
			label: "Not sent yet",
			tile: "border-warning bg-warning/15 hover:bg-warning/25",
			dot: "bg-warning",
		},
		cooking: {
			label: "In kitchen",
			tile: "border-info bg-info/10 hover:bg-info/20",
			dot: "bg-info",
		},
		to_pay: {
			label: "Served, to pay",
			tile: "border-foreground/40 bg-muted hover:bg-muted/70",
			dot: "bg-foreground",
		},
		empty: {
			label: "No items yet",
			tile: "border-muted-foreground/50 border-dashed bg-background hover:bg-muted",
			dot: "bg-muted-foreground",
		},
	};

/** From this long before a booking, staff must choose who gets the table. */
const BOOKED_SOON_MS = 2 * 60 * 60_000;

const GRID = "grid grid-cols-[repeat(auto-fill,minmax(12rem,1fr))] gap-3";
const TILE =
	"h-28 flex-col items-stretch justify-between rounded-xl border-2 p-3 text-left";

function OrderButton({
	order,
	now,
	booking,
	onSelect,
}: {
	order: PosOrder;
	now: number;
	/** When the next party comes, so staff can ask for the table in time. */
	booking?: string;
	onSelect: (orderId: string) => void;
}) {
	const state = STATES[orderState(order)];
	return (
		<Button
			variant="ghost"
			className={cn(TILE, state.tile)}
			onClick={() => onSelect(order.id)}
		>
			<span className="flex items-baseline justify-between gap-2">
				<b className="text-lg">
					{order.table?.table_number ?? orderTitle(order)}
				</b>
				<span className={cn("text-xs", !booking && "text-muted-foreground")}>
					{booking ?? `#${order.number}`}
				</span>
			</span>
			<span className="flex items-center gap-2">
				<span className={cn("size-2.5 shrink-0 rounded-full", state.dot)} />
				{state.label}
			</span>
			<span className="flex items-center justify-between gap-2 tabular-nums">
				<b>{formatMoney(order.balance)}</b>
				<span className="flex items-center gap-2 text-muted-foreground text-xs">
					{order.order_type === "dine_in" && (
						<span className="flex items-center gap-1">
							<Users className="size-3.5" aria-label="Guests" />
							{order.guests}
						</span>
					)}
					<span className="flex items-center gap-1">
						<Clock className="size-3.5" aria-label="Open for" />
						{minutesSince(order.created_at, now)}m
					</span>
				</span>
			</span>
		</Button>
	);
}

function SeatModal({
	payload: { name, onSeat, onWalkIn },
	close,
}: ModalContentProps<{
	name: string;
	onSeat: () => void;
	onWalkIn: () => void;
}>) {
	const choose = (action: () => void) => () => {
		close();
		action();
	};
	return (
		<div className="grid gap-2">
			<Button className="h-12 text-base" onClick={choose(onSeat)}>
				Seat {name}
			</Button>
			<Button
				variant="outline"
				className="h-12 text-base"
				onClick={choose(onWalkIn)}
			>
				Someone else, keep the booking
			</Button>
			<Button variant="ghost" className="h-12" onClick={close}>
				Cancel
			</Button>
		</div>
	);
}

export function Floor({
	publicId,
	timezone,
	onSelect,
}: {
	publicId: string;
	timezone: string;
	onSelect: (orderId: string) => void;
}) {
	const { data: orders } = useSuspenseQuery(posOrdersQueryOptions(publicId));
	const { data: sections } = useSuspenseQuery(sectionsQueryOptions(publicId));
	// An empty section id lists every table of the restaurant.
	const { data: tables } = useSuspenseQuery(tablesQueryOptions(publicId, ""));
	const createOrder = useCreatePosOrder(publicId);
	const { data: reservations = [] } = useQuery(
		posReservationsQueryOptions(publicId),
	);
	const { open } = useModal();
	const now = useNow();

	const describe = (booking: PosReservation) =>
		`${formatToLocal(booking.start_time, timezone, "HH:mm")} ${booking.name} (${booking.party_size})`;

	const startAt = (table: { id: number; table_number: string }) => {
		const walkIn = () => start({ order_type: "dine_in", table_id: table.id });
		const booking = reservations.find(({ table_ids }) =>
			table_ids.includes(table.id),
		);
		if (!booking || Date.parse(booking.start_time) - now > BOOKED_SOON_MS) {
			walkIn();
			return;
		}
		open({
			title: `Table ${table.table_number} is booked`,
			description: [describe(booking), booking.notes]
				.filter(Boolean)
				.join(" · "),
			size: "sm",
			Content: SeatModal,
			payload: {
				name: booking.name,
				onSeat: () =>
					start({
						order_type: "dine_in",
						table_id: table.id,
						reservation_id: booking.id,
					}),
				onWalkIn: walkIn,
			},
		});
	};

	// The buttons turn off only after a render, so a fast double tap gets through them.
	const isStarting = useRef(false);
	const start = async (values: PosOrderInput) => {
		if (isStarting.current) return;
		isStarting.current = true;
		const order = await createOrder.mutateAsync(values).catch(() => null);
		isStarting.current = false;
		if (order) onSelect(order.id);
	};

	const withoutTable = orders.data.filter((order) => !order.table);

	return (
		<div className="grid gap-6">
			<section className="grid gap-3" aria-label="Takeaway and walk-in">
				<div className="flex flex-wrap items-center gap-2">
					<h2 className="mr-auto font-semibold text-lg">
						Takeaway and walk-in
					</h2>
					<Button
						className="h-12 px-5 text-base"
						disabled={createOrder.isPending}
						onClick={() => start({ order_type: "takeaway" })}
					>
						New takeaway
					</Button>
					<Button
						className="h-12 px-5 text-base"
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
					<div className={GRID}>
						{withoutTable.map((order) => (
							<OrderButton
								key={order.id}
								order={order}
								now={now}
								onSelect={onSelect}
							/>
						))}
					</div>
				)}
			</section>

			{sections.data.length === 0 && (
				<p className="text-muted-foreground text-sm">
					No tables yet. A manager can add them in POS Setup, under Tables & QR.
				</p>
			)}
			{sections.data.map((section) => (
				<section
					key={section.id}
					className="grid gap-3"
					aria-label={section.name}
				>
					<h2 className="font-semibold text-lg">{section.name}</h2>
					<div className={GRID}>
						{tables.data
							// The API sends the section's public id here, although the type says number.
							.filter((table) => String(table.section_id) === section.id)
							.sort((a, b) =>
								a.table_number.localeCompare(b.table_number, undefined, {
									numeric: true,
								}),
							)
							.flatMap((table) => {
								const booking = reservations.find(({ table_ids }) =>
									table_ids.includes(table.id),
								);
								const tableOrders = orders.data.filter(
									(order) => order.table?.id === table.id,
								);
								if (tableOrders.length > 0) {
									return tableOrders.map((order) => (
										<OrderButton
											key={order.id}
											order={order}
											now={now}
											booking={
												booking &&
												Date.parse(booking.start_time) - now <= BOOKED_SOON_MS
													? `Booked ${formatToLocal(booking.start_time, timezone, "HH:mm")}`
													: undefined
											}
											onSelect={onSelect}
										/>
									));
								}
								return [
									<Button
										key={table.id}
										variant="outline"
										className={cn(TILE, booking && "border-info")}
										disabled={table.maintenance_status || createOrder.isPending}
										onClick={() => startAt(table)}
									>
										<b className="text-lg">{table.table_number}</b>
										{booking && (
											<span className="truncate">
												Booked {describe(booking)}
											</span>
										)}
										<span className="text-muted-foreground">
											{table.maintenance_status
												? "Maintenance"
												: `Free · ${table.capacity} seats`}
										</span>
									</Button>,
								];
							})}
					</div>
				</section>
			))}
		</div>
	);
}
