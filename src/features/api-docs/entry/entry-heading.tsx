import { BookOpen } from "lucide-react";
import { Heading } from "@/components/ui/heading";

export function ApiDocsEntryHeading() {
	return (
		<Heading
			title="Restaurant API Documentation"
			description="Select a domain to explore the available REST API endpoints and integration guides."
			icon={BookOpen}
		/>
	);
}
