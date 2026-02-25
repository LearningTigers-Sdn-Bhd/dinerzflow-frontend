import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { DataTableView } from "./view";

interface DataTableSkeletonProps {
	rowCount?: number;
	columnCount?: number;
	cardCount?: number;
	searchWidth?: string;
	filterCount?: number;
	showViewOptions?: boolean;
}

/**
 * DataTableSkeleton provides a unified loading state for both Desktop and Mobile views.
 * It follows the same responsive structure as the actual DataTable.
 */
export function DataTableSkeleton({
	rowCount = 5,
	columnCount = 4,
	cardCount = 3,
	searchWidth = "w-[150px] lg:w-[250px]",
	filterCount = 1,
	showViewOptions = true,
}: DataTableSkeletonProps) {
	return (
		<div className="flex flex-col gap-4">
			{/* Toolbar Skeleton */}
			<div className="flex items-center justify-between gap-2">
				<div className="flex flex-1 flex-col-reverse items-start gap-y-2 sm:flex-row sm:items-center sm:space-x-2">
					<Skeleton className={cn("h-8", searchWidth)} />
					<div className="flex gap-x-2">
						{Array.from({ length: filterCount }).map((_, i) => (
							<Skeleton
								key={`filter-${
									// biome-ignore lint/suspicious/noArrayIndexKey: Static skeleton array
									i
								}`}
								className="h-8 w-[100px] border-dashed"
							/>
						))}
					</div>
				</div>
				<div className="flex items-center gap-2">
					<Skeleton className="h-8 w-8 md:hidden" /> {/* Mobile Sort */}
					{showViewOptions && (
						<Skeleton className="h-8 w-[70px] hidden md:flex" />
					)}
				</div>
			</div>

			{/* Desktop Table Skeleton */}
			<DataTableView mode="desktop">
				<div className="rounded-md border overflow-hidden">
					<div className="h-10 border-b bg-muted/50 px-4 flex items-center gap-4">
						{Array.from({ length: columnCount }).map((_, i) => (
							<Skeleton
								key={`head-${
									// biome-ignore lint/suspicious/noArrayIndexKey: Static skeleton array
									i
								}`}
								className="h-4 flex-1"
							/>
						))}
					</div>
					<div className="divide-y">
						{Array.from({ length: rowCount }).map((_, i) => (
							<div
								key={`row-${
									// biome-ignore lint/suspicious/noArrayIndexKey: Static skeleton array
									i
								}`}
								className="h-12 px-4 flex items-center gap-4"
							>
								{Array.from({ length: columnCount }).map((_, j) => (
									<Skeleton
										key={`cell-${i}-${
											// biome-ignore lint/suspicious/noArrayIndexKey: Static skeleton array
											j
										}`}
										className="h-4 flex-1"
									/>
								))}
							</div>
						))}
					</div>
				</div>
			</DataTableView>

			{/* Mobile Card List Skeleton */}
			<DataTableView mode="mobile">
				<div className="space-y-3">
					{Array.from({ length: cardCount }).map((_, i) => (
						<div
							key={`card-${
								// biome-ignore lint/suspicious/noArrayIndexKey: Static skeleton array
								i
							}`}
							className="rounded-xl border p-4 space-y-3 bg-card"
						>
							<div className="flex justify-between items-center">
								<Skeleton className="h-5 w-1/2" />
								<Skeleton className="h-5 w-10" />
							</div>
							<Skeleton className="h-4 w-3/4" />
							<div className="pt-2 flex gap-2">
								<Skeleton className="h-8 flex-1" />
								<Skeleton className="h-8 flex-1" />
							</div>
						</div>
					))}
				</div>
			</DataTableView>

			{/* Pagination Skeleton */}
			<div className="flex items-center justify-between px-2">
				<Skeleton className="h-4 w-[120px] hidden sm:block" />
				<div className="flex items-center space-x-2">
					<Skeleton className="size-8" />
					<Skeleton className="size-8" />
					<Skeleton className="size-8" />
					<Skeleton className="size-8" />
				</div>
			</div>
		</div>
	);
}
