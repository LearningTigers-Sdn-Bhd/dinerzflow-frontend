import { Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
	Card,
	CardDescription,
	CardFooter,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { useInboundEndpointsActions } from "@/features/restaurants/webhooks/inbound/endpoints-context";
import type { InboundEndpoint } from "@/server/api/inbound-endpoints/schema";

interface EndpointCardProps {
	endpoint: InboundEndpoint;
}

export function EndpointCard({ endpoint }: EndpointCardProps) {
	const { openDetails } = useInboundEndpointsActions();

	return (
		<Card className="h-full flex flex-col justify-between">
			<CardHeader>
				<div className="flex items-center justify-between gap-2">
					<CardTitle className="line-clamp-1">{endpoint.name}</CardTitle>
					<div className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-muted text-muted-foreground border shrink-0">
						{endpoint.method}
					</div>
				</div>
				<CardDescription className="line-clamp-2 min-h-[2.5rem]">
					{endpoint.description}
				</CardDescription>
			</CardHeader>
			<CardFooter>
				<Button
					variant="outline"
					size="sm"
					className="w-full gap-2"
					onClick={() => openDetails(endpoint.slug)}
				>
					<Info className="w-4 h-4" />
					Endpoint Details
				</Button>
			</CardFooter>
		</Card>
	);
}
