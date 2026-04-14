import {
	Download,
	Edit,
	FileText,
	ImageIcon,
	MoreVertical,
	Trash2,
} from "lucide-react";
import { Image } from "@/components/image-handler";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { RestaurantRecommendation } from "@/server/api/restaurant-recommendations/schema";
import { resolveMediaUrl } from "./lib/resolve-media-url";
import { useRecommendationsActions } from "./recommendations-actions-context";

interface RecommendationsGridProps {
	recommendations: RestaurantRecommendation[];
}

export function RecommendationsGrid({
	recommendations,
}: RecommendationsGridProps) {
	if (recommendations.length === 0) {
		return (
			<div className="flex h-[300px] flex-col items-center justify-center rounded-lg border-2 border-dashed">
				<p className="text-muted-foreground">
					No recommendations found. Add some media to get started!
				</p>
			</div>
		);
	}

	return (
		<div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
			{recommendations.map((recommendation) => (
				<RecommendationCard
					key={recommendation.public_id}
					recommendation={recommendation}
				/>
			))}
		</div>
	);
}

function RecommendationCard({
	recommendation,
}: {
	recommendation: RestaurantRecommendation;
}) {
	const { openEditModal, openDeleteModal, permissions } =
		useRecommendationsActions();

	const handleView = () => {
		const baseUrl = import.meta.env.VITE_IMAGE_SERVICE_URL;

		let url = "";
		if (recommendation.media_type === "image" && recommendation.image_url) {
			url = recommendation.image_url.startsWith("http")
				? recommendation.image_url
				: `${baseUrl}/${recommendation.image_url}`;
		} else if (
			recommendation.media_type === "pdf" &&
			recommendation.document_url
		) {
			url = resolveMediaUrl(recommendation.document_url);
		}

		if (url) {
			window.open(url, "_blank");
		}
	};

	return (
		<Card className="gap-0 overflow-hidden p-0 transition-shadow hover:shadow-md">
			<CardContent className="p-0">
				<div className="group relative flex aspect-[4/3] items-center justify-center bg-muted">
					<button
						type="button"
						className="flex h-full w-full cursor-pointer items-center justify-center"
						onClick={handleView}
						aria-label={`Preview ${recommendation.name}`}
					>
						{recommendation.media_type === "image" &&
						recommendation.image_url ? (
							<Image
								src={recommendation.image_url}
								alt={recommendation.name}
								className="h-full w-full object-cover"
							/>
						) : recommendation.media_type === "pdf" ? (
							<div className="flex flex-col items-center gap-2">
								<FileText className="h-12 w-12 text-primary" />
								<span className="font-medium text-muted-foreground text-xs uppercase">
									PDF Document
								</span>
							</div>
						) : (
							<ImageIcon className="h-12 w-12 text-muted-foreground" />
						)}
					</button>

					<div className="absolute top-2 right-2 opacity-0 transition-opacity group-hover:opacity-100">
						<DropdownMenu>
							<DropdownMenuTrigger
								render={
									<Button
										variant="secondary"
										size="icon"
										className="h-8 w-8 bg-white/80 backdrop-blur-sm"
										onClick={(event) => event.stopPropagation()}
									>
										<MoreVertical className="h-4 w-4" />
									</Button>
								}
							/>
							<DropdownMenuContent align="end">
								<DropdownMenuItem onClick={handleView}>
									<Download className="mr-2 h-4 w-4" />
									Download
								</DropdownMenuItem>
								{permissions.canEditRecommendations && (
									<DropdownMenuItem
										onClick={() => openEditModal(recommendation)}
									>
										<Edit className="mr-2 h-4 w-4" />
										Edit
									</DropdownMenuItem>
								)}
								{permissions.canDeleteRecommendations && (
									<DropdownMenuItem
										variant="destructive"
										onClick={() => openDeleteModal(recommendation)}
									>
										<Trash2 className="mr-2 h-4 w-4" />
										Delete
									</DropdownMenuItem>
								)}
							</DropdownMenuContent>
						</DropdownMenu>
					</div>
				</div>
			</CardContent>
			<CardFooter
				className="flex cursor-pointer flex-col items-start p-3"
				onClick={handleView}
			>
				<p className="w-full truncate font-medium text-sm">
					{recommendation.name}
				</p>
				{recommendation.message && (
					<p className="mt-0.5 line-clamp-1 text-muted-foreground text-xs">
						{recommendation.message}
					</p>
				)}
			</CardFooter>
		</Card>
	);
}
