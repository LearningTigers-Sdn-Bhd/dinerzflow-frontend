import {
	ChevronLeft,
	ChevronRight,
	ChevronsLeft,
	ChevronsRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { useDataTableContext } from "./context";

type DataTablePaginationProps = {
	className?: string;
};

export function DataTablePagination({ className }: DataTablePaginationProps) {
	const { table } = useDataTableContext();
	const currentPage = table.getState().pagination.pageIndex + 1;
	const totalPages = table.getPageCount();
	const useCompactPager = totalPages > 5;
	const middlePageValue =
		currentPage > 2 && currentPage < totalPages - 1
			? `${currentPage}`
			: undefined;

	const showPrevious = currentPage > 1;
	const showNext = currentPage < totalPages;
	const showFirst = totalPages >= 3 && currentPage > 2 && !useCompactPager;
	const showLast =
		totalPages >= 3 && currentPage < totalPages - 1 && !useCompactPager;
	const compactMiddlePages = Array.from(
		{ length: totalPages },
		(_, index) => index + 1,
	).filter(
		(pageNumber) =>
			pageNumber !== 1 &&
			pageNumber !== 2 &&
			pageNumber !== totalPages - 1 &&
			pageNumber !== totalPages,
	);

	return (
		<div
			className={cn(
				"flex flex-col items-center gap-4 overflow-clip px-2",
				"md:flex-row md:items-center md:justify-between md:gap-3",
				className,
			)}
			style={{ overflowClipMargin: 1 }}
		>
			<div className="order-1 font-medium text-sm md:order-2">
				Page {currentPage} of {totalPages}
			</div>

			<div className="order-2 flex items-center justify-center gap-2 md:order-3">
				<div className="flex items-center space-x-2">
					{showFirst && (
						<Button
							variant="outline"
							className="size-9 p-0 md:size-8"
							onClick={() => table.setPageIndex(0)}
						>
							<span className="sr-only">Go to first page</span>
							<ChevronsLeft className="h-4 w-4" />
						</Button>
					)}

					{showPrevious && (
						<Button
							variant="outline"
							className="size-9 p-0 md:size-8"
							onClick={() => table.previousPage()}
						>
							<span className="sr-only">Go to previous page</span>
							<ChevronLeft className="h-4 w-4" />
						</Button>
					)}

					{useCompactPager ? (
						<>
							<Button
								variant={currentPage === 1 ? "default" : "outline"}
								className="h-9 min-w-9 px-2 md:h-8 md:min-w-8"
								onClick={() => table.setPageIndex(0)}
							>
								<span className="sr-only">Go to page 1</span>1
							</Button>

							<Button
								variant={currentPage === 2 ? "default" : "outline"}
								className="h-9 min-w-9 px-2 md:h-8 md:min-w-8"
								onClick={() => table.setPageIndex(1)}
							>
								<span className="sr-only">Go to page 2</span>2
							</Button>

							<Select
								value={middlePageValue}
								onValueChange={(value) => {
									table.setPageIndex(Number(value) - 1);
								}}
							>
								<SelectTrigger className="h-9 w-[130px] md:h-8 md:w-[120px]">
									<span className="text-sm">
										{middlePageValue
											? `Page ${middlePageValue}`
											: "Select page"}
									</span>
								</SelectTrigger>
								<SelectContent side="top">
									{compactMiddlePages.map((pageNumber) => (
										<SelectItem key={pageNumber} value={`${pageNumber}`}>
											Page {pageNumber}
										</SelectItem>
									))}
								</SelectContent>
							</Select>

							<Button
								variant={currentPage === totalPages - 1 ? "default" : "outline"}
								className="h-9 min-w-9 px-2 md:h-8 md:min-w-8"
								onClick={() => table.setPageIndex(totalPages - 2)}
							>
								<span className="sr-only">Go to page {totalPages - 1}</span>
								{totalPages - 1}
							</Button>

							<Button
								variant={currentPage === totalPages ? "default" : "outline"}
								className="h-9 min-w-9 px-2 md:h-8 md:min-w-8"
								onClick={() => table.setPageIndex(totalPages - 1)}
							>
								<span className="sr-only">Go to page {totalPages}</span>
								{totalPages}
							</Button>
						</>
					) : (
						Array.from({ length: totalPages }, (_, index) => index + 1).map(
							(pageNumber) => (
								<Button
									key={pageNumber}
									variant={currentPage === pageNumber ? "default" : "outline"}
									className="h-9 min-w-9 px-2 md:h-8 md:min-w-8"
									onClick={() => table.setPageIndex(pageNumber - 1)}
								>
									<span className="sr-only">Go to page {pageNumber}</span>
									{pageNumber}
								</Button>
							),
						)
					)}

					{showNext && (
						<Button
							variant="outline"
							className="size-9 p-0 md:size-8"
							onClick={() => table.nextPage()}
						>
							<span className="sr-only">Go to next page</span>
							<ChevronRight className="h-4 w-4" />
						</Button>
					)}

					{showLast && (
						<Button
							variant="outline"
							className="size-9 p-0 md:size-8"
							onClick={() => table.setPageIndex(table.getPageCount() - 1)}
						>
							<span className="sr-only">Go to last page</span>
							<ChevronsRight className="h-4 w-4" />
						</Button>
					)}
				</div>
			</div>

			<div className="order-3 flex items-center justify-center gap-2 md:order-1">
				<Select
					value={`${table.getState().pagination.pageSize}`}
					onValueChange={(value) => {
						table.setPageSize(Number(value));
					}}
				>
					<SelectTrigger className="h-9 w-[96px] md:h-8 md:w-[90px]">
						<SelectValue placeholder={table.getState().pagination.pageSize} />
					</SelectTrigger>
					<SelectContent side="top">
						{[10, 25, 50, 100].map((pageSize) => (
							<SelectItem key={pageSize} value={`${pageSize}`}>
								{pageSize}
							</SelectItem>
						))}
					</SelectContent>
				</Select>
				<p className="font-medium text-sm">per page</p>
			</div>
		</div>
	);
}
