import { format } from "date-fns";
import { CalendarIcon } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Bar, BarChart, CartesianGrid, XAxis } from "recharts";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import {
	ChartContainer,
	ChartTooltip,
	ChartTooltipContent,
} from "@/components/ui/chart";
import {
	Popover,
	PopoverContent,
	PopoverTrigger,
} from "@/components/ui/popover";
import {
	dateOnlyToDateInZone,
	formatDateOnlyInZone,
	getCurrentLocalDate,
} from "@/lib/datetime";
import { cn } from "@/lib/utils";
import type { RedemptionTrend } from "@/server/api/analytics/schema";

type Period = 7 | 14 | 21;

const PERIODS: { label: string; value: Period }[] = [
	{ label: "7d", value: 7 },
	{ label: "14d", value: 14 },
	{ label: "21d", value: 21 },
];

interface RedemptionTrendsChartProps {
	trends: RedemptionTrend[];
	period: Period;
	startDate: string;
	timezone: string;
	onPeriodChange: (period: Period) => void;
	onDateChange: (date: string) => void;
}

export function RedemptionTrendsChart({
	trends,
	period,
	startDate,
	timezone,
	onPeriodChange,
	onDateChange,
}: RedemptionTrendsChartProps) {
	const [calendarOpen, setCalendarOpen] = useState(false);
	const [isMounted, setIsMounted] = useState(false);

	useEffect(() => {
		setIsMounted(true);
	}, []);

	const chartConfig = {
		count: {
			label: "Redemptions",
			color: "var(--primary)",
		},
	};

	const chartData = useMemo(() => {
		return trends.map((trend) => {
			return {
				date: formatDateOnlyInZone(trend.date as string, timezone, "MMM dd"),
				count: trend.count,
			};
		});
	}, [trends, timezone]);

	const selectedDate = useMemo(() => {
		try {
			return dateOnlyToDateInZone(startDate, timezone);
		} catch {
			return dateOnlyToDateInZone(getCurrentLocalDate(timezone), timezone);
		}
	}, [startDate, timezone]);

	function handleDateSelect(date: Date | undefined) {
		if (!date) return;
		onDateChange(format(date, "yyyy-MM-dd"));
		setCalendarOpen(false);
	}

	const todayInTimezone = getCurrentLocalDate(timezone);

	const periodLabel = `Daily voucher redemptions over the last ${period} days`;

	return (
		<Card className="h-full">
			<CardHeader>
				<div className="flex items-start justify-between gap-4 flex-wrap">
					<div>
						<CardTitle>Redemption Trends</CardTitle>
						<CardDescription className="mt-1">{periodLabel}</CardDescription>
					</div>

					{/* Controls */}
					<div className="flex items-center gap-2">
						{/* Period toggle buttons */}
						<div className="flex rounded-lg border border-border overflow-hidden">
							{PERIODS.map((p) => (
								<button
									key={p.value}
									type="button"
									onClick={() => onPeriodChange(p.value)}
									className={cn(
										"px-3 h-8 text-sm font-medium transition-colors border-r border-border last:border-r-0",
										period === p.value
											? "bg-primary text-primary-foreground"
											: "bg-background hover:bg-muted text-foreground",
									)}
								>
									{p.label}
								</button>
							))}
						</div>

						{/* Date picker */}
						<Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
							<PopoverTrigger
								render={
									<Button
										variant="outline"
										size="sm"
										className="gap-1.5 text-sm font-normal"
									/>
								}
							>
								<CalendarIcon className="size-3.5" />
								{format(selectedDate, "MMM d, yyyy")}
							</PopoverTrigger>
							<PopoverContent align="end" className="w-auto p-0">
								<Calendar
									mode="single"
									selected={selectedDate}
									onSelect={handleDateSelect}
									disabled={(date) =>
										format(date, "yyyy-MM-dd") > todayInTimezone
									}
									initialFocus
								/>
							</PopoverContent>
						</Popover>
					</div>
				</div>
			</CardHeader>

			<CardContent>
				{!isMounted || trends.length === 0 ? (
					<div className="flex items-center justify-center h-[300px] text-sm text-muted-foreground border border-dashed rounded-md">
						{!isMounted ? "Loading chart..." : "No trend data available."}
					</div>
				) : (
					<ChartContainer
						config={chartConfig}
						className="h-[300px] w-full aspect-auto"
					>
						<BarChart
							accessibilityLayer
							data={chartData}
							margin={{ top: 20, right: 8 }}
						>
							<CartesianGrid vertical={false} />
							<XAxis
								dataKey="date"
								tickLine={false}
								tickMargin={10}
								axisLine={false}
							/>
							<ChartTooltip
								cursor={false}
								content={<ChartTooltipContent hideLabel={false} />}
							/>
							<Bar dataKey="count" fill="var(--color-count)" radius={8} />
						</BarChart>
					</ChartContainer>
				)}
			</CardContent>
		</Card>
	);
}
