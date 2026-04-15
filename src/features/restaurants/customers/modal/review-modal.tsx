import { useQuery } from "@tanstack/react-query";
import { ImageOff, Loader2, MessageSquareText } from "lucide-react";
import type { ModalContentProps } from "@/components/modal/modal-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { customerQueryOptions } from "@/server/api/customers";
import type { Customer } from "@/server/api/customers/schema";

interface ReviewModalPayload {
	restaurantId: string;
	customer: Customer;
}

export function ReviewModal({
	payload: { restaurantId, customer },
	close,
}: ModalContentProps<ReviewModalPayload>) {
	const { data, isLoading, error } = useQuery(
		customerQueryOptions(restaurantId, customer.public_id),
	);

	if (isLoading) {
		return (
			<div className="flex h-48 items-center justify-center">
				<Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
			</div>
		);
	}

	if (error) {
		return (
			<div className="flex h-48 flex-col items-center justify-center gap-2 text-destructive">
				<p className="font-medium text-sm">Failed to load customer review</p>
				<Button variant="outline" size="sm" onClick={close}>
					Close
				</Button>
			</div>
		);
	}

	const review = data?.data.customer_review;

	if (!review) {
		return (
			<div className="flex h-48 flex-col items-center justify-center gap-2 text-muted-foreground">
				<MessageSquareText className="h-8 w-8 opacity-50" />
				<p className="text-sm">No review data available for this customer.</p>
			</div>
		);
	}

	return (
		<div className="space-y-4 py-2">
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
