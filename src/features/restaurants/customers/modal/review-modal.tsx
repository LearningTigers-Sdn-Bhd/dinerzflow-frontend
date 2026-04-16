import { useQuery } from "@tanstack/react-query";
import { ImageOff, Loader2, MessageSquareText } from "lucide-react";
import { useMemo, useState } from "react";
import type { ModalContentProps } from "@/components/modal/modal-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
	customerReviewQueryOptions,
	customerReviewsQueryOptions,
} from "@/server/api/customers";
import type { Customer } from "@/server/api/customers/schema";

interface ReviewModalPayload {
	restaurantId: string;
	customer: Customer;
}

export function ReviewModal({
	payload: { restaurantId, customer },
	close,
}: ModalContentProps<ReviewModalPayload>) {
	const [view, setView] = useState<"list" | "detail">("list");
	const [selectedReviewId, setSelectedReviewId] = useState<number | null>(null);

	const {
		data: listData,
		isLoading: isListLoading,
		error: listError,
	} = useQuery(customerReviewsQueryOptions(restaurantId, customer.public_id));

	const reviews = listData?.data ?? [];
	const sortedReviews = useMemo(
		() =>
			[...reviews].sort((a, b) => {
				const dateA = a.completed_at ?? a.created_at;
				const dateB = b.completed_at ?? b.created_at;
				return new Date(dateB).getTime() - new Date(dateA).getTime();
			}),
		[reviews],
	);

	const {
		data: detailData,
		isLoading: isDetailLoading,
		error: detailError,
	} = useQuery({
		...customerReviewQueryOptions(
			restaurantId,
			customer.public_id,
			String(selectedReviewId ?? ""),
		),
		enabled: view === "detail" && selectedReviewId !== null,
	});

	if (isListLoading) {
		return (
			<div className="flex h-48 items-center justify-center">
				<Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
			</div>
		);
	}

	if (listError) {
		return (
			<div className="flex h-48 flex-col items-center justify-center gap-2 text-destructive">
				<p className="font-medium text-sm">Failed to load customer reviews</p>
				<Button variant="outline" size="sm" onClick={close}>
					Close
				</Button>
			</div>
		);
	}

	if (view === "list") {
		if (sortedReviews.length === 0) {
			return (
				<div className="flex h-48 flex-col items-center justify-center gap-2 text-muted-foreground">
					<MessageSquareText className="h-8 w-8 opacity-50" />
					<p className="text-sm">No review data available for this customer.</p>
				</div>
			);
		}

		return (
			<div className="space-y-3 py-2">
				<p className="font-medium text-sm">Reviews (Latest First)</p>
				<div className="max-h-[420px] space-y-2 overflow-y-auto">
					{sortedReviews.map((review) => (
						<button
							key={review.id}
							type="button"
							onClick={() => {
								setSelectedReviewId(review.id);
								setView("detail");
							}}
							className="w-full rounded-lg border p-3 text-left transition-colors hover:bg-muted/30"
						>
							<div className="mb-2 flex items-center justify-between gap-2">
								<div className="flex items-center gap-2">
									<Badge variant="success">Completed</Badge>
									{review.star ? (
										<Badge variant="outline">{review.star}/5 stars</Badge>
									) : (
										<Badge variant="secondary">No rating</Badge>
									)}
								</div>
								<span className="text-muted-foreground text-xs">
									{new Date(
										review.completed_at ?? review.created_at,
									).toLocaleString()}
								</span>
							</div>
							<p className="line-clamp-2 text-sm">
								{review.message || (
									<span className="text-muted-foreground italic">
										No message provided.
									</span>
								)}
							</p>
						</button>
					))}
				</div>
			</div>
		);
	}

	if (isDetailLoading) {
		return (
			<div className="flex h-48 items-center justify-center">
				<Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
			</div>
		);
	}

	if (detailError || !detailData?.data) {
		return (
			<div className="flex h-48 flex-col items-center justify-center gap-2 text-destructive">
				<p className="font-medium text-sm">Failed to load review detail</p>
				<div className="flex gap-2">
					<Button variant="outline" size="sm" onClick={() => setView("list")}>
						Back to reviews
					</Button>
					<Button variant="outline" size="sm" onClick={close}>
						Close
					</Button>
				</div>
			</div>
		);
	}

	const review = detailData.data;

	return (
		<div className="space-y-4 py-2">
			<div>
				<Button variant="ghost" size="sm" onClick={() => setView("list")}>
					Back to reviews
				</Button>
			</div>

			<div className="space-y-2">
				<div className="flex items-center gap-2">
					<Badge variant="success">Completed</Badge>
					{review.star ? (
						<Badge variant="outline">{review.star}/5 stars</Badge>
					) : (
						<Badge variant="secondary">No rating</Badge>
					)}
					{review.completed_at ? (
						<span className="text-muted-foreground text-xs">
							{new Date(review.completed_at).toLocaleString()}
						</span>
					) : null}
				</div>
				<div className="rounded-lg border bg-muted/20 p-3 text-sm leading-relaxed">
					{review.message || (
						<span className="text-muted-foreground italic">
							No message provided.
						</span>
					)}
				</div>
			</div>

			<div className="space-y-2">
				<p className="font-medium text-sm">Proof Image</p>
				{review.proof_img_url ? (
					<img
						src={review.proof_img_url}
						alt={`Review proof from ${customer.name}`}
						className="max-h-[360px] w-full rounded-lg border object-contain"
					/>
				) : (
					<div className="flex h-36 items-center justify-center rounded-lg border border-dashed text-muted-foreground text-sm">
						<ImageOff className="mr-2 h-4 w-4" />
						No proof image provided.
					</div>
				)}
			</div>
		</div>
	);
}
