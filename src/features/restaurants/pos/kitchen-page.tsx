import { useSuspenseQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
	posKitchenQueryOptions,
	useUpdatePosKitchenLine,
} from "@/server/api/pos";
import type { PosKitchenLine } from "@/server/api/pos/schema";

const LATE_AFTER_MINUTES = 15;

export function KitchenPage({ publicId }: { publicId: string }) {
	const { data: lines } = useSuspenseQuery(posKitchenQueryOptions(publicId));
	const update = useUpdatePosKitchenLine(publicId);
	const [now, setNow] = useState(() => Date.now());

	useEffect(() => {
		const timer = setInterval(() => setNow(Date.now()), 30_000);
		return () => clearInterval(timer);
	}, []);

	// Items sent later to the same order are a new ticket, so the wait time stays true.
	const tickets = new Map<string, PosKitchenLine[]>();
	for (const line of lines) {
		const key = `${line.order.id}-${line.sent_at}`;
		tickets.set(key, [...(tickets.get(key) ?? []), line]);
	}

	if (tickets.size === 0) {
		return (
			<p className="py-16 text-center text-muted-foreground">
				Nothing to cook. New orders show up here by themselves.
			</p>
		);
	}

	return (
		<div className="grid items-start gap-4 sm:grid-cols-2 xl:grid-cols-3">
			{[...tickets].map(([key, ticket]) => {
				const { order, sent_at } = ticket[0];
				const minutes = Math.max(
					0,
					Math.floor((now - Date.parse(sent_at)) / 60_000),
				);
				return (
					<article key={key} className="rounded-xl border bg-card">
						<header className="flex items-center justify-between border-b p-3">
							<h2 className="font-bold text-lg">
								{order.table_number
									? `Table ${order.table_number}`
									: order.order_type === "takeaway"
										? "Takeaway"
										: "Walk-in"}{" "}
								<span className="font-normal text-muted-foreground text-sm">
									#{order.number}
								</span>
							</h2>
							<Badge
								variant={
									minutes >= LATE_AFTER_MINUTES ? "destructive" : "secondary"
								}
							>
								{minutes} min
							</Badge>
						</header>
						<ul className="divide-y">
							{ticket.map((line) => (
								<li
									key={line.id}
									className="flex items-center justify-between gap-3 p-3"
								>
									<div>
										<p className="font-medium">
											{line.quantity} × {line.name}
										</p>
										{line.modifiers.length > 0 && (
											<p className="text-muted-foreground text-sm">
												{line.modifiers.map((m) => m.option).join(", ")}
											</p>
										)}
										{line.note && (
											<p className="font-medium text-destructive text-sm">
												{line.note}
											</p>
										)}
									</div>
									<Button
										className="h-11 min-w-20"
										variant={line.status === "sent" ? "outline" : "default"}
										disabled={update.isPending}
										onClick={() =>
											update.mutate({
												id: line.id,
												status: line.status === "sent" ? "ready" : "served",
											})
										}
									>
										{line.status === "sent" ? "Ready" : "Served"}
									</Button>
								</li>
							))}
						</ul>
					</article>
				);
			})}
		</div>
	);
}
