import { useQuery, useSuspenseQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { posOrdersQueryOptions, posShiftQueryOptions } from "@/server/api/pos";
import type { Restaurant } from "@/server/api/restaurants/schema";
import { Floor } from "./floor";
import { MenuGrid } from "./menu-grid";
import { OrderTicket } from "./order-ticket";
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
	const order = orders.data.find((candidate) => candidate.id === orderId);

	return (
		<div className="grid gap-6">
			{shift === null && (
				<p className="rounded-lg border border-warning/40 bg-warning/20 p-3 text-sm">
					No shift is open on {register?.name}, so you can take orders but not
					payments.{" "}
					<Link
						to="/restaurants/$publicId/pos/shift"
						params={{ publicId }}
						className="font-medium underline"
					>
						Open a shift
					</Link>
				</p>
			)}
			{order ? (
				<div className="grid items-start gap-6 lg:grid-cols-[1fr_22rem]">
					<MenuGrid publicId={publicId} orderId={order.id} />
					<OrderTicket
						restaurant={restaurant}
						order={order}
						canManage={canManage}
						onLeave={() => onSelect(undefined)}
					/>
				</div>
			) : (
				<Floor publicId={publicId} canManage={canManage} onSelect={onSelect} />
			)}
		</div>
	);
}
