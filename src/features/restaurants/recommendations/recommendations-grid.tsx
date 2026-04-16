import {
	closestCenter,
	DndContext,
	type DragEndEvent,
	KeyboardSensor,
	PointerSensor,
	useSensor,
	useSensors,
} from "@dnd-kit/core";
import {
	arrayMove,
	rectSortingStrategy,
	SortableContext,
	sortableKeyboardCoordinates,
	useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
	Download,
	Edit,
	FileText,
	ImageIcon,
	MoreVertical,
	Move,
	Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { Image } from "@/components/image-handler";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import type { RestaurantRecommendation } from "@/server/api/restaurant-recommendations/schema";
import { resolveMediaUrl } from "./lib/resolve-media-url";
import { useRecommendationsActions } from "./recommendations-actions-context";

interface RecommendationsGridProps {
	recommendations: RestaurantRecommendation[];
}

export function RecommendationsGrid({
	recommendations,
}: RecommendationsGridProps) {
	const { reorderRecommendations, permissions } = useRecommendationsActions();
	const sensors = useSensors(
		useSensor(PointerSensor, {
			activationConstraint: { distance: 8 },
		}),
		useSensor(KeyboardSensor, {
			coordinateGetter: sortableKeyboardCoordinates,
		}),
	);

	const orderedRecommendations = [...recommendations].sort(
		(a, b) => a.send_order - b.send_order,
	);

	const handleDragEnd = async (event: DragEndEvent) => {
		if (!permissions.canEditRecommendations) return;

		const { active, over } = event;
		if (!over || active.id === over.id) return;

		const oldIndex = orderedRecommendations.findIndex(
			(item) => item.public_id === active.id,
		);
		const newIndex = orderedRecommendations.findIndex(
			(item) => item.public_id === over.id,
		);

		if (oldIndex < 0 || newIndex < 0) return;

		const reordered = arrayMove(orderedRecommendations, oldIndex, newIndex);

		try {
			await reorderRecommendations(reordered.map((item) => item.public_id));
		} catch {
			toast.error("Failed to reorder recommendations");
		}
	};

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
		<DndContext
			sensors={sensors}
			collisionDetection={closestCenter}
			onDragEnd={handleDragEnd}
		>
			<SortableContext
				items={orderedRecommendations.map(
					(recommendation) => recommendation.public_id,
				)}
				strategy={rectSortingStrategy}
			>
				<div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
					{orderedRecommendations.map((recommendation) => (
						<RecommendationCard
							key={recommendation.public_id}
							recommendation={recommendation}
							canDrag={permissions.canEditRecommendations}
						/>
					))}
				</div>
			</SortableContext>
		</DndContext>
	);
}

function RecommendationCard({
	recommendation,
	canDrag,
}: {
	recommendation: RestaurantRecommendation;
	canDrag: boolean;
}) {
	const { openEditModal, openDeleteModal, permissions } =
		useRecommendationsActions();
	const {
		attributes,
		listeners,
		setNodeRef,
		transform,
		transition,
		isDragging,
	} = useSortable({
		id: recommendation.public_id,
		disabled: !canDrag,
	});

	const style = {
		transform: CSS.Transform.toString(transform),
		transition,
	};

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
		<Card
			ref={setNodeRef}
			style={style}
			className={cn(
				"gap-0 overflow-hidden p-0 transition-shadow hover:shadow-md",
				isDragging && "opacity-70 ring-2 ring-primary/40",
			)}
		>
			<CardContent className="p-0">
				<div className="group relative flex aspect-[4/3] items-center justify-center bg-muted">
					<div className="absolute top-2 left-2 z-10">
						{canDrag ? (
							<Button
								type="button"
								variant="secondary"
								className="h-8 cursor-grab gap-1.5 bg-white/85 px-2 backdrop-blur-sm active:cursor-grabbing"
								onClick={(event) => event.stopPropagation()}
								aria-label={`Reorder ${recommendation.name}`}
								{...attributes}
								{...listeners}
							>
								<Move className="h-4 w-4" />
								<span className="font-semibold text-xs">
									#{recommendation.send_order}
								</span>
							</Button>
						) : (
							<div className="inline-flex h-8 items-center gap-1.5 rounded-md bg-white/85 px-2 backdrop-blur-sm">
								<Move className="h-4 w-4 text-muted-foreground" />
								<span className="font-semibold text-xs">
									#{recommendation.send_order}
								</span>
							</div>
						)}
					</div>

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
