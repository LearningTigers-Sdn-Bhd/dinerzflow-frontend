import { LayoutGrid } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
	Empty,
	EmptyContent,
	EmptyDescription,
	EmptyHeader,
	EmptyMedia,
	EmptyTitle,
} from "@/components/ui/empty";
import { cn } from "@/lib/utils";
import { useDataTableContext } from "./context";

interface DataTableEmptyProps {
	className?: string;
}

export function DataTableEmpty({ className }: DataTableEmptyProps) {
	const { config } = useDataTableContext();

	return (
		<Empty className={cn("border-none bg-transparent", className)}>
			<EmptyMedia variant="icon">
				<LayoutGrid className="size-4" />
			</EmptyMedia>
			<EmptyHeader>
				<EmptyTitle>{config?.empty?.title ?? "No data found"}</EmptyTitle>
				<EmptyDescription>
					{config?.empty?.description ??
						"There are no items to display at the moment."}
				</EmptyDescription>
			</EmptyHeader>
			{config?.empty?.action && (
				<EmptyContent>
					<Button
						variant="outline"
						size="sm"
						onClick={config.empty.action.onClick}
					>
						{config.empty.action.label}
					</Button>
				</EmptyContent>
			)}
		</Empty>
	);
}
