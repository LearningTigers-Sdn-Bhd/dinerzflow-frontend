import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, redirect } from "@tanstack/react-router";
import { Sparkles } from "lucide-react";
import { useMemo } from "react";
import { Heading } from "@/components/ui/heading";
import { useBreadcrumbs } from "@/hooks/use-breadcrumbs";
import { restaurantQueryOptions } from "@/server/api/restaurants";

export const Route = createFileRoute(
	"/_authenticated/restaurants/$publicId/surprise-mechanics",
)({
	loader: async ({ context, params }) => {
		const restaurantData = await context.queryClient.ensureQueryData(
			restaurantQueryOptions(params.publicId),
		);

		const features = restaurantData.data.features || [];
		const isEnabled = features.some((f) => f.feature === "surprise_mechanics");

		if (!isEnabled) {
			throw redirect({
				to: "/restaurants/$publicId",
				params: { publicId: params.publicId },
			});
		}

		return {
			restaurant: restaurantData.data,
		};
	},
	head: ({ loaderData }) => ({
		meta: [
			{
				title: `[Surprise Mechanics] ${loaderData?.restaurant?.name || "Restaurant"} | DinerzFlow`,
			},
		],
	}),
	component: SurpriseMechanicsPlaceholder,
});

function SurpriseMechanicsPlaceholder() {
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
			{ label: "Surprise Mechanics", link: null },
		],
		[restaurant.name, publicId],
	);
	useBreadcrumbs(breadcrumbs);

	return (
		<div className="space-y-6">
			<Heading
				title="Surprise Mechanics"
				description="Run lucky draws and engagement activities for your customers."
				icon={Sparkles}
			/>

			<div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed bg-muted/5 py-24 text-center">
				<div className="mb-4 rounded-full bg-primary/10 p-6">
					<Sparkles className="size-12 text-primary" />
				</div>
				<h3 className="font-bold text-xl">Coming Soon</h3>
				<p className="mt-2 max-w-sm text-muted-foreground">
					The lucky draw and customer engagement system is under development.
					Engage your customers with exciting rewards and surprise events soon.
				</p>
			</div>
		</div>
	);
}
