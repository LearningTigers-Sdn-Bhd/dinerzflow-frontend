import { z } from "zod";

export const dashboardMetricsSchema = z.object({
	total_restaurants: z.number(),
	weekly_bookings: z.number(),
	active_vouchers: z.number(),
	unread_alerts: z.number(),
});

export const recentRestaurantSchema = z.object({
	public_id: z.string(),
	name: z.string(),
	role: z.string(),
	total_customers: z.number(),
	total_vouchers: z.number(),
	today_reservations: z.number(),
});

export const dashboardOverviewSchema = z.object({
	metrics: dashboardMetricsSchema,
	recent_restaurants: z.array(recentRestaurantSchema),
});

export type DashboardMetrics = z.infer<typeof dashboardMetricsSchema>;
export type RecentRestaurant = z.infer<typeof recentRestaurantSchema>;
export type DashboardOverview = z.infer<typeof dashboardOverviewSchema>;
