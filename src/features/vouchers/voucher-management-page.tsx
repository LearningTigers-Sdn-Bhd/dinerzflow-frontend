import { useQuery, useSuspenseQuery } from "@tanstack/react-query";
import { Ticket } from "lucide-react";
import { lazy, Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Main } from "@/components/layout/main";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Heading } from "@/components/ui/heading";
import { VouchersSummarySection } from "@/features/vouchers/analytics-widgets/vouchers-summary-section";
import { RestaurantSelector } from "@/features/vouchers/components/restaurant-selectors";
import { ScanVoucherFlow } from "@/features/vouchers/form/scan-voucher-flow";
import {
	useVoucherManagement,
	VoucherManagementProvider,
} from "@/features/vouchers/voucher-management-context";
import { useBreadcrumbs } from "@/hooks/use-breadcrumbs";
import { voucherAnalyticsQueryOptions } from "@/server/api/analytics";
import type { Restaurant } from "@/server/api/restaurants";
import { restaurantsQueryOptions } from "@/server/api/restaurants";
import { restaurantSearchDefaults } from "@/server/api/restaurants/schema";

const restaurantLookupSearch = {
	...restaurantSearchDefaults,
	lifecycle_state: "all" as const,
	per_page: 100,
};

const RedemptionTrendsChart = lazy(() =>
	import("@/features/vouchers/analytics-widgets/redemption-trends-chart").then(
		(module) => ({ default: module.RedemptionTrendsChart }),
	),
);

const RecentActivityList = lazy(() =>
	import("@/features/vouchers/analytics-widgets/recent-activity-list").then(
		(module) => ({ default: module.RecentActivityList }),
	),
);

const TopVouchersTable = lazy(() =>
	import("@/features/vouchers/analytics-widgets/top-vouchers-table").then(
		(module) => ({ default: module.TopVouchersTable }),
	),
);

export function VoucherManagementPage() {
	const { data: restaurantsResponse } = useQuery(
		restaurantsQueryOptions(restaurantLookupSearch),
	);
	const restaurants = restaurantsResponse?.data ?? [];

	return (
		<VoucherManagementProvider restaurants={restaurants}>
			<VoucherManagementContent restaurants={restaurants} />
		</VoucherManagementProvider>
	);
}

function VoucherManagementContent({
	restaurants,
}: {
	restaurants: Restaurant[];
}) {
	const {
		selectedRestaurantId,
		setSelectedRestaurantId,
		period,
		setPeriod,
		startDate,
		setStartDate,
		effectiveTimezone,
	} = useVoucherManagement();

	const [scannerKey, setScannerKey] = useState(0);
	const [shouldRenderAnalytics, setShouldRenderAnalytics] = useState(false);
	const analyticsSectionRef = useRef<HTMLElement | null>(null);

	const analyticsRestaurantId =
		selectedRestaurantId === "all" ? undefined : selectedRestaurantId;

	const { data: analytics } = useSuspenseQuery(
		voucherAnalyticsQueryOptions(
			analyticsRestaurantId,
			period,
			startDate,
			effectiveTimezone,
		),
	);

	const scannerRestaurantId = useMemo(() => {
		if (selectedRestaurantId !== "all") {
			return selectedRestaurantId;
		}

		return restaurants[0]?.id ?? "";
	}, [selectedRestaurantId, restaurants]);

	const breadcrumbs = useMemo(
		() => [
			{ label: "Dashboard", link: "/dashboard" },
			{ label: "Vouchers", link: null },
		],
		[],
	);
	useBreadcrumbs(breadcrumbs);

	useEffect(() => {
		if (shouldRenderAnalytics) return;

		const node = analyticsSectionRef.current;
		if (!node) return;

		const observer = new IntersectionObserver(
			(entries) => {
				const [entry] = entries;
				if (!entry?.isIntersecting) return;

				setShouldRenderAnalytics(true);
				observer.disconnect();
			},
			{ rootMargin: "180px 0px" },
		);

		observer.observe(node);

		return () => {
			observer.disconnect();
		};
	}, [shouldRenderAnalytics]);

	useEffect(() => {
		if (shouldRenderAnalytics) return;

		const idleWindow = window as Window & {
			requestIdleCallback?: (callback: IdleRequestCallback) => number;
			cancelIdleCallback?: (handle: number) => void;
		};

		let timeoutId: ReturnType<typeof setTimeout> | null = null;
		let idleId: number | null = null;

		if (idleWindow.requestIdleCallback) {
			idleId = idleWindow.requestIdleCallback(() => {
				setShouldRenderAnalytics(true);
			});
		} else {
			timeoutId = setTimeout(() => {
				setShouldRenderAnalytics(true);
			}, 1000);
		}

		return () => {
			if (idleId !== null && idleWindow.cancelIdleCallback) {
				idleWindow.cancelIdleCallback(idleId);
			}
			if (timeoutId) {
				clearTimeout(timeoutId);
			}
		};
	}, [shouldRenderAnalytics]);

	return (
		<Main className="flex flex-col gap-6">
			<Heading
				icon={Ticket}
				title="Voucher Management"
				description="Scan and redeem vouchers, then monitor analytics across restaurants."
			>
				<div className="flex flex-col gap-2 sm:flex-row">
					<RestaurantSelector
						value={selectedRestaurantId}
						onValueChange={setSelectedRestaurantId}
						restaurants={restaurants}
					/>
				</div>
			</Heading>

			<Card>
				<CardHeader>
					<CardTitle>Scan Vouchers</CardTitle>
				</CardHeader>
				<CardContent>
					{scannerRestaurantId ? (
						<ScanVoucherFlow
							key={scannerKey}
							variant="inline"
							payload={{ restaurantId: scannerRestaurantId }}
							close={() => setScannerKey((prev) => prev + 1)}
						/>
					) : (
						<p className="text-muted-foreground text-sm">
							No eligible restaurant available for scanning.
						</p>
					)}
				</CardContent>
			</Card>

			<section ref={analyticsSectionRef} className="flex flex-col gap-6">
				<VouchersSummarySection summary={analytics.summary} />
				{shouldRenderAnalytics ? (
					<>
						<Suspense
							fallback={
								<div className="h-[360px] w-full rounded-lg bg-muted/40" />
							}
						>
							<RedemptionTrendsChart
								trends={analytics.redemption_trends}
								period={period}
								startDate={startDate}
								timezone={effectiveTimezone}
								onPeriodChange={setPeriod}
								onDateChange={setStartDate}
							/>
						</Suspense>
						<div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
							<div className="lg:col-span-2">
								<Suspense
									fallback={
										<div className="h-[260px] w-full rounded-lg bg-muted/40" />
									}
								>
									<RecentActivityList
										activities={analytics.recent_activity}
										timezone={effectiveTimezone}
									/>
								</Suspense>
							</div>
							<div className="lg:col-span-1">
								<Suspense
									fallback={
										<div className="h-[260px] w-full rounded-lg bg-muted/40" />
									}
								>
									<TopVouchersTable vouchers={analytics.top_vouchers} />
								</Suspense>
							</div>
						</div>
					</>
				) : (
					<>
						<div className="h-[360px] w-full rounded-lg bg-muted/30" />
						<div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
							<div className="lg:col-span-2">
								<div className="h-[260px] w-full rounded-lg bg-muted/30" />
							</div>
							<div className="lg:col-span-1">
								<div className="h-[260px] w-full rounded-lg bg-muted/30" />
							</div>
						</div>
					</>
				)}
			</section>
		</Main>
	);
}
