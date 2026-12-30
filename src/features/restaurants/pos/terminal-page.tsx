import { useQuery, useSuspenseQuery } from "@tanstack/react-query";
import { posOrdersQueryOptions, posShiftQueryOptions } from "@/server/api/pos";
import type { Restaurant } from "@/server/api/restaurants/schema";
import { useShowCustomer } from "./customer-channel";
import { Floor } from "./floor";
import { MenuGrid } from "./menu-grid";
import { OrderTicket } from "./order-ticket";
import { useOpenShift } from "./use-open-shift";
import { usePosRegister } from "./use-pos-register";

export function TerminalPage({
	restaurant,
	orderId,
	canManage,
	onSelect,
}: {
	restaurant: Restaurant;
	orderId?: string;
	canManage: boolean;
	onSelect: (orderId?: string) => void;
}) {
	const publicId = restaurant.id;
	const { data: orders } = useSuspenseQuery(posOrdersQueryOptions(publicId));
	const { register } = usePosRegister(publicId);
	const { data: shift } = useQuery({
		...posShiftQueryOptions(publicId, register?.id),
		enabled: Boolean(register),
	});
	const openShift = useOpenShift(publicId);
	const order = orders.data.find((candidate) => candidate.id === orderId);
	useShowCustomer(publicId, order ?? null);

	return (
		<div className="flex flex-col gap-4 md:h-full">
			{shift === null && (
				<p className="rounded-lg border border-warning/40 bg-warning/20 p-3 text-sm">
					No shift is open on {register?.name}, so you can take orders but not
					payments.{" "}
					<button
						type="button"
						onClick={openShift}
						className="font-medium underline"
					>
						Open a shift
					</button>
				</p>
			)}
			{order ? (
				<div className="grid gap-4 md:min-h-0 md:flex-1 md:grid-cols-[1fr_20rem] md:grid-rows-1 lg:grid-cols-[1fr_24rem]">
					<MenuGrid
						publicId={publicId}
						orderId={order.id}
						canManage={canManage}
					/>
					<OrderTicket
						restaurant={restaurant}
						order={order}
						canManage={canManage}
						onLeave={() => onSelect(undefined)}
					/>
				</div>
			) : (
				<Floor
					publicId={publicId}
					timezone={restaurant.timezone}
					onSelect={onSelect}
				/>
			)}
		</div>
	);
}
