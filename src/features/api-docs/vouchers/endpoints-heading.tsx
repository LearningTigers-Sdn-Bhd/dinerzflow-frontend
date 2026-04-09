import { useNavigate } from "@tanstack/react-router";
import { ArrowLeft, Ticket } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Heading } from "@/components/ui/heading";

interface VoucherEndpointsHeadingProps {
	publicId: string;
	isPublic?: boolean;
}

export function VoucherEndpointsHeading({
	publicId,
	isPublic,
}: VoucherEndpointsHeadingProps) {
	const navigate = useNavigate();

	return (
		<Heading
			title="Voucher API Endpoints"
			description="Explore and test the available REST API endpoints for the voucher domain."
			icon={Ticket}
		>
			{isPublic ? (
				<Button
					variant="headerOutline"
					size="sm"
					className="gap-2"
					onClick={() =>
						navigate({
							to: "/api-docs/restaurants/$publicId",
							params: { publicId },
						})
					}
				>
					<ArrowLeft className="h-4 w-4" />
					Back to Domains
				</Button>
			) : (
				<Button
					variant="headerOutline"
					size="sm"
					className="gap-2"
					onClick={() =>
						navigate({
							to: "/restaurants/$publicId/vouchers",
							params: { publicId },
						})
					}
				>
					<ArrowLeft className="h-4 w-4" />
					Back to Vouchers
				</Button>
			)}
		</Heading>
	);
}
