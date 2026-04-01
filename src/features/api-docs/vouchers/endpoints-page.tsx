import { useSuspenseQuery } from "@tanstack/react-query";
import { Info } from "lucide-react";
import { useMemo } from "react";
import { Button } from "@/components/ui/button";
import {
	Card,
	CardDescription,
	CardFooter,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import {
	publicVoucherEndpointListOptions,
	voucherEndpointListOptions,
} from "@/server/api/api-docs/vouchers";
import type { VoucherEndpoint } from "@/server/api/api-docs/vouchers/schema";
import { useVoucherEndpointsActions } from "./endpoints-context";
import { VoucherEndpointsHeading } from "./endpoints-heading";

const CATEGORIES = ["basic", "distributions", "redeems"] as const;

interface VoucherEndpointCardProps {
	endpoint: VoucherEndpoint;
}

function VoucherEndpointCard({ endpoint }: VoucherEndpointCardProps) {
	const { openDetails } = useVoucherEndpointsActions();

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

interface VoucherEndpointsListProps {
	endpoints: VoucherEndpoint[];
	publicId: string;
	isPublic?: boolean;
}

function VoucherEndpointsList({
	endpoints,
	publicId,
	isPublic,
}: VoucherEndpointsListProps) {
	const groupedEndpoints = useMemo(() => {
		const groups: Record<string, VoucherEndpoint[]> = Object.fromEntries(
			CATEGORIES.map((cat) => [cat, []]),
		);

		for (const endpoint of endpoints) {
			if (groups[endpoint.category] !== undefined) {
				groups[endpoint.category].push(endpoint);
			}
		}

		return groups;
	}, [endpoints]);

	return (
		<div className="space-y-10">
			<VoucherEndpointsHeading publicId={publicId} isPublic={isPublic} />

			{Object.entries(groupedEndpoints).map(([category, items]) => (
				<section key={category} className="space-y-6">
					<div className="flex items-center gap-4">
						<h3 className="text-lg font-semibold capitalize tracking-tight">
							{category}
						</h3>
						<div className="h-px flex-1 bg-border" />
					</div>

					<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
						{items.map((endpoint) => (
							<VoucherEndpointCard key={endpoint.slug} endpoint={endpoint} />
						))}
					</div>

					{items.length === 0 && (
						<p className="text-sm text-muted-foreground italic py-4">
							No endpoints available for this category.
						</p>
					)}
				</section>
			))}
		</div>
	);
}

function AuthenticatedVoucherEndpoints({ publicId }: { publicId: string }) {
	const { data: endpoints } = useSuspenseQuery(
		voucherEndpointListOptions(publicId),
	);
	return (
		<VoucherEndpointsList
			endpoints={endpoints}
			publicId={publicId}
			isPublic={false}
		/>
	);
}

function PublicVoucherEndpoints({ publicId }: { publicId: string }) {
	const { data: endpoints } = useSuspenseQuery(
		publicVoucherEndpointListOptions(publicId),
	);
	return (
		<VoucherEndpointsList
			endpoints={endpoints}
			publicId={publicId}
			isPublic={true}
		/>
	);
}

interface VoucherEndpointsPageProps {
	publicId: string;
	isPublic?: boolean;
}

export function VoucherEndpointsPage({
	publicId,
	isPublic,
}: VoucherEndpointsPageProps) {
	if (isPublic) {
		return <PublicVoucherEndpoints publicId={publicId} />;
	}

	return <AuthenticatedVoucherEndpoints publicId={publicId} />;
}
