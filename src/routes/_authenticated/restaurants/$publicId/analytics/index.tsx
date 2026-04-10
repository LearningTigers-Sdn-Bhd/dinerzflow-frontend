import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { BarChart2 } from "lucide-react";
import { useMemo } from "react";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { useBreadcrumbs } from "@/hooks/use-breadcrumbs";
import { restaurantQueryOptions } from "@/server/api/restaurants";

export const Route = createFileRoute(
	"/_authenticated/restaurants/$publicId/analytics/",
)({
	loader: async ({ context: { queryClient }, params }) => {
		const data = await queryClient.ensureQueryData(
			restaurantQueryOptions(params.publicId),
		);
		return {
			restaurant: data.data,
		};
	},
	head: ({ loaderData }) => ({
		meta: [
			{
				title: `[Analytics] ${loaderData?.restaurant?.name || "Restaurant"} | DinerzFlow`,
			},
		],
	}),
	component: AnalyticsIndexComponent,
});

function AnalyticsIndexComponent() {
	const { publicId } = Route.useParams();
	const { data: restaurantData } = useSuspenseQuery(
		restaurantQueryOptions(publicId),
	);
	const restaurant = restaurantData.data;

	const breadcrumbs = useMemo(
		() => [
			{ label: "Dashboard", link: "/dashboard" },
			{ label: "Restaurants", link: "/restaurants" },
			{ label: restaurant.name, link: `/restaurants/${publicId}` },
			{ label: "Analytics", link: null },
		],
		[restaurant.name, publicId],
	);
	useBreadcrumbs(breadcrumbs);

	return (
		<div className="flex h-full items-center justify-center p-8">
			<Card className="w-full max-w-md text-center">
				<CardHeader>
					<div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
						<BarChart2 className="h-6 w-6 text-primary" />
					</div>
					<CardTitle className="text-2xl">Analytics Overview</CardTitle>
					<CardDescription>
						General restaurant performance metrics are coming soon. For now,
						check out the Vouchers tab for detailed redemption data.
					</CardDescription>
				</CardHeader>
				<CardContent>
					{/* Placeholder for future overview metrics */}
				</CardContent>
			</Card>
		</div>
	);
}
