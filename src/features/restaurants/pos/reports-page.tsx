import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { type ReactNode, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "@/components/ui/table";
import { useModal } from "@/hooks/use-modal";
import { formatToLocal, getCurrentLocalDate } from "@/lib/datetime";
import {
	posSalesReportQueryOptions,
	posShiftsQueryOptions,
} from "@/server/api/pos";
import { AUDIT_ACTIONS, PAYMENT_METHODS } from "@/server/api/pos/schema";
import type { Restaurant } from "@/server/api/restaurants/schema";
import { downloadCsv } from "./csv";
import { formatMoney } from "./money";
import { shiftRows } from "./print-rows";
import { PrintModal } from "./receipt";

function ReportTable({
	title,
	file,
	head,
	rows,
	rowAction,
}: {
	title: string;
	/** Name of the downloaded file. */
	file: string;
	head: string[];
	rows: string[][];
	/** A button at the end of each row, by its place in rows. */
	rowAction?: (index: number) => ReactNode;
}) {
	return (
		<section className="grid gap-2">
			<div className="flex items-center justify-between gap-2">
				<h2 className="font-semibold">{title}</h2>
				{rows.length > 0 && (
					<Button
						size="sm"
						variant="outline"
						aria-label={`Download ${title} for Excel`}
						onClick={() =>
							downloadCsv(file, [
								head,
								// Excel adds up plain numbers only.
								...rows.map((row) =>
									row.map((cell) =>
										cell.replace(
											/^(-?)RM\s?(-?[\d,.]+)$/,
											(_, sign, amount) => sign + amount.replaceAll(",", ""),
										),
									),
								),
							])
						}
					>
						Download
					</Button>
				)}
			</div>
			{rows.length === 0 ? (
				<p className="text-muted-foreground text-sm">Nothing yet.</p>
			) : (
				<Table>
					<TableHeader>
						<TableRow>
							{head.map((label) => (
								<TableHead key={label}>{label}</TableHead>
							))}
							{rowAction && <TableHead />}
						</TableRow>
					</TableHeader>
					<TableBody>
						{rows.map((row, place) => (
							// biome-ignore lint/suspicious/noArrayIndexKey: two rows can read the same, and nothing in a row keeps state.
							<TableRow key={`${place}|${row.join("|")}`}>
								{row.map((cell, index) => (
									<TableCell key={head[index]} className="tabular-nums">
										{cell}
									</TableCell>
								))}
								{rowAction && (
									<TableCell className="text-right">
										{rowAction(place)}
									</TableCell>
								)}
							</TableRow>
						))}
					</TableBody>
				</Table>
			)}
		</section>
	);
}

export function ReportsPage({ restaurant }: { restaurant: Restaurant }) {
	const { open } = useModal();
	const today = getCurrentLocalDate(restaurant.timezone);
	const [from, setFrom] = useState(today);
	const [to, setTo] = useState(today);
	const isValidRange = Boolean(from && to && from <= to);
	const { data: report, error } = useQuery({
		...posSalesReportQueryOptions(restaurant.id, from, to),
		enabled: isValidRange,
		placeholderData: keepPreviousData,
	});
	const { data: shifts, error: shiftsError } = useQuery(
		posShiftsQueryOptions(restaurant.id),
	);

	const period = `${from}-to-${to}`;

	return (
		<div className="grid gap-8">
			<div className="flex flex-wrap items-end gap-4">
				<div className="grid gap-1.5">
					<Label htmlFor="pos-from">From</Label>
					<Input
						id="pos-from"
						type="date"
						max={to}
						value={from}
						onChange={(event) => setFrom(event.target.value)}
					/>
				</div>
				<div className="grid gap-1.5">
					<Label htmlFor="pos-to">To</Label>
					<Input
						id="pos-to"
						type="date"
						min={from}
						value={to}
						onChange={(event) => setTo(event.target.value)}
					/>
				</div>
				{!isValidRange && (
					<p className="text-destructive text-sm">Choose a valid date range.</p>
				)}
			</div>
			{(error ?? shiftsError) && (
				<p className="text-destructive text-sm">
					{(error ?? shiftsError)?.message}
				</p>
			)}

			{report && (
				<>
					<dl className="grid grid-cols-2 gap-3 md:grid-cols-4">
						{[
							["Sales with tax", formatMoney(report.total)],
							["Orders", report.orders_count],
							["Average order", formatMoney(report.average_order)],
							["Refunds", formatMoney(report.refunds)],
							["Tips", formatMoney(report.tips)],
							["Food cost", formatMoney(report.food_cost)],
							["Gross profit before tax", formatMoney(report.gross_profit)],
							["Discounts", formatMoney(report.discounts)],
							["Service charge", formatMoney(report.service_charge)],
							["Tax", formatMoney(report.tax)],
							[
								`Voided (${report.voided_items_count})`,
								formatMoney(report.voided_items_value),
							],
						].map(([label, value]) => (
							<div key={label} className="rounded-xl border bg-card p-4">
								<dt className="text-muted-foreground text-sm">{label}</dt>
								<dd className="font-bold text-xl tabular-nums">{value}</dd>
							</div>
						))}
					</dl>
					<ReportTable
						title="Money received"
						file={`payments-${period}`}
						head={["Method", "Received", "Refunded", "Net"]}
						rows={report.payment_methods.map((row) => [
							PAYMENT_METHODS[row.payment_method],
							formatMoney(row.received),
							formatMoney(row.refunded),
							formatMoney(row.net),
						])}
					/>
					<ReportTable
						title="Dishes"
						file={`dishes-${period}`}
						head={["Dish", "Sold", "Sales before discount", "Food cost"]}
						rows={report.items.map((item) => [
							item.name,
							String(item.quantity),
							formatMoney(item.sales),
							formatMoney(item.food_cost),
						])}
					/>
					<ReportTable
						title="Sales by day"
						file={`days-${period}`}
						head={["Day", "Orders", "Guests", "Sales with tax"]}
						rows={report.days.map((day) => [
							day.period,
							String(day.orders_count),
							String(day.guests),
							formatMoney(day.total),
						])}
					/>
					<ReportTable
						title="Sales by hour"
						file={`hours-${period}`}
						head={["Hour", "Orders", "Guests", "Sales with tax"]}
						rows={report.hours.map((hour) => [
							`${hour.period}:00`,
							String(hour.orders_count),
							String(hour.guests),
							formatMoney(hour.total),
						])}
					/>
					<ReportTable
						title="Sales by staff"
						file={`staff-${period}`}
						head={["Opened by", "Orders", "Discounts", "Sales with tax"]}
						rows={report.staff.map((person) => [
							person.name ?? "Guests, by QR code",
							String(person.orders_count),
							formatMoney(person.discounts),
							formatMoney(person.total),
						])}
					/>
					<ReportTable
						title="Voids, discounts and refunds"
						file={`staff-actions-${period}`}
						head={[
							"When",
							"Staff",
							"Action",
							"Order",
							"What",
							"Amount",
							"Reason",
						]}
						rows={report.actions.map((entry) => [
							formatToLocal(entry.created_at, restaurant.timezone),
							entry.user,
							AUDIT_ACTIONS[entry.action],
							`#${entry.order_number}`,
							entry.detail ?? "",
							formatMoney(entry.amount),
							entry.reason ?? "",
						])}
					/>
					{report.actions.length === 500 && (
						<p className="text-muted-foreground text-sm">
							Only the latest 500 are shown. Choose fewer days to see older
							ones.
						</p>
					)}
				</>
			)}

			<ReportTable
				rowAction={(index) => {
					const shift = shifts?.[index];
					return (
						shift && (
							<Button
								size="sm"
								variant="outline"
								onClick={() =>
									open({
										title: "Shift report",
										Content: PrintModal,
										payload: {
											rows: shiftRows({
												shift,
												restaurantName: restaurant.name,
												formatTime: (time) =>
													formatToLocal(time, restaurant.timezone),
											}),
										},
									})
								}
							>
								Report
							</Button>
						)
					);
				}}
				title="Latest shifts"
				file="shifts"
				head={[
					"Till",
					"Opened",
					"By",
					"Closed",
					"Expected",
					"Counted",
					"Difference",
				]}
				rows={(shifts ?? []).map((shift) => [
					shift.register.name,
					formatToLocal(shift.created_at, restaurant.timezone),
					shift.opened_by,
					shift.closed_at
						? formatToLocal(shift.closed_at, restaurant.timezone)
						: "Open",
					formatMoney(shift.expected_cash),
					shift.counted_cash ? formatMoney(shift.counted_cash) : "",
					shift.variance ? formatMoney(shift.variance) : "",
				])}
			/>
		</div>
	);
}
