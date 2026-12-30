import { useQuery, useSuspenseQuery } from "@tanstack/react-query";
import { Undo2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
	NativeSelect,
	NativeSelectOption,
} from "@/components/ui/native-select";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import {
	posKitchenQueryOptions,
	posMenuQueryOptions,
	posServedLinesQueryOptions,
	useDismissPosVoidedLine,
	useUpdatePosKitchenLine,
} from "@/server/api/pos";
import type { PosKitchenLine } from "@/server/api/pos/schema";
import { writeSetting } from "./device";
import { useSetting } from "./device-setup";
import { hasPrinter } from "./printer";
import { markAsPrinted, useAutoDocket } from "./use-auto-docket";
import { minutesSince, useNow } from "./use-now";

const LATE_AFTER_MINUTES = 15;

/** Lines without a station are everyone's, so nothing is ever missed. */
const isFor = (station: string) => (line: PosKitchenLine) =>
	!station || !line.station || line.station === station;

export function KitchenPage({
	publicId,
	timezone,
}: {
	publicId: string;
	timezone: string;
}) {
	const { data } = useSuspenseQuery(posKitchenQueryOptions(publicId));
	const { data: served = [] } = useQuery(posServedLinesQueryOptions(publicId));
	const { data: menu = [] } = useQuery(posMenuQueryOptions(publicId));
	const { data: canPrint } = useQuery({
		queryKey: ["pos-printer", "connected"],
		queryFn: hasPrinter,
	});
	const stationKey = `station:${publicId}`;
	const stations = [
		...new Set(menu.flatMap((category) => category.station ?? [])),
	].sort();
	const stored = useSetting(stationKey) ?? "";
	// A station that was renamed must not leave this screen empty.
	const station = stations.includes(stored) ? stored : "";
	const isPrinting = useSetting("auto-dockets") === "on";
	const lines = data.filter(isFor(station));
	const justServed = served.filter(isFor(station));
	useAutoDocket(lines, isPrinting && menu.length > 0, timezone);
	const update = useUpdatePosKitchenLine(publicId);
	const dismiss = useDismissPosVoidedLine(publicId);
	const now = useNow();

	// Items sent later to the same order are a new ticket, so the wait time stays true.
	const tickets = new Map<string, PosKitchenLine[]>();
	for (const line of lines) {
		const key = `${line.order.id}-${line.sent_at}`;
		tickets.set(key, [...(tickets.get(key) ?? []), line]);
	}

	return (
		<div className="grid gap-4">
			{(stations.length > 0 || canPrint) && (
				<div className="flex flex-wrap items-center gap-6">
					{stations.length > 0 && (
						<div className="flex items-center gap-2">
							<Label htmlFor="pos-station">Station</Label>
							<NativeSelect
								id="pos-station"
								value={station}
								onChange={(event) =>
									writeSetting(stationKey, event.target.value)
								}
							>
								<NativeSelectOption value="">All</NativeSelectOption>
								{stations.map((name) => (
									<NativeSelectOption key={name} value={name}>
										{name}
									</NativeSelectOption>
								))}
							</NativeSelect>
						</div>
					)}
					{canPrint && (
						<div className="flex items-center gap-2">
							<Switch
								id="pos-auto-dockets"
								checked={isPrinting}
								onCheckedChange={(on) => {
									if (on) markAsPrinted(data);
									writeSetting("auto-dockets", on ? "on" : "off");
								}}
							/>
							<Label htmlFor="pos-auto-dockets">Print new orders here</Label>
						</div>
					)}
				</div>
			)}
			{tickets.size === 0 && (
				<p className="py-16 text-center text-muted-foreground">
					Nothing to cook. New orders show up here by themselves.
				</p>
			)}
			<div className="grid grid-cols-[repeat(auto-fill,minmax(18rem,1fr))] items-start gap-4">
				{[...tickets].map(([key, ticket]) => {
					const { order, sent_at } = ticket[0];
					const minutes = minutesSince(sent_at, now);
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
										{order.table_number
											? `#${order.number}`
											: `No. ${order.daily_number}`}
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
										className={cn(
											"flex items-center justify-between gap-3 p-3",
											line.status === "voided" && "bg-destructive/10",
										)}
									>
										<div>
											{line.status === "voided" && (
												<p role="alert" className="font-bold text-destructive">
													Cancelled, do not cook
												</p>
											)}
											<p
												className={cn(
													"font-medium text-lg",
													line.status === "voided" && "line-through",
												)}
											>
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
										{line.status === "voided" ? (
											<Button
												className="h-11 min-w-20"
												variant="destructive"
												disabled={dismiss.isPending}
												onClick={() => dismiss.mutate(line.id)}
											>
												OK
											</Button>
										) : (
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
										)}
									</li>
								))}
							</ul>
						</article>
					);
				})}
			</div>
			{justServed.length > 0 && (
				<section className="grid gap-2 border-t pt-4">
					<h2 className="font-semibold">Just served</h2>
					<ul className="flex flex-wrap gap-2">
						{justServed.map((line) => (
							<li key={line.id}>
								<Button
									variant="outline"
									className="h-11"
									disabled={update.isPending}
									aria-label={`Bring back ${line.name}, order ${line.order.number}`}
									onClick={() =>
										update.mutate({ id: line.id, status: "ready" })
									}
								>
									<Undo2 /> {line.quantity} × {line.name} · #{line.order.number}
								</Button>
							</li>
						))}
					</ul>
				</section>
			)}
		</div>
	);
}
