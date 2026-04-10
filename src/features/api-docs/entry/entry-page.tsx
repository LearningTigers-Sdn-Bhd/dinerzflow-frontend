import { ApiDocsCard } from "../components/api-docs-card";
import { useApiDocsDomains } from "./entry-context";
import { ApiDocsEntryHeading } from "./entry-heading";

interface ApiDocsEntryPageProps {
	publicId: string;
}

export function ApiDocsEntryPage({ publicId }: ApiDocsEntryPageProps) {
	const domains = useApiDocsDomains(publicId);

	return (
		<div className="space-y-10">
			<ApiDocsEntryHeading />

			<div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
				{domains.map((domain) => (
					<ApiDocsCard
						key={domain.id}
						title={domain.title}
						description={domain.description}
						icon={domain.icon}
						to={domain.to}
						params={{ publicId }}
					/>
				))}
			</div>

			{domains.length === 0 && (
				<div className="flex flex-col items-center justify-center space-y-4 py-20 text-center">
					<p className="text-muted-foreground italic">
						No documentation domains are currently available for this
						restaurant.
					</p>
				</div>
			)}
		</div>
	);
}
