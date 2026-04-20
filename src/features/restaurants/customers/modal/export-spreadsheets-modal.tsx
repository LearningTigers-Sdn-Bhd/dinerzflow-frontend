import { useSuspenseQuery } from "@tanstack/react-query";
import { Download, FileSpreadsheet, Loader2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import type { ModalContentProps } from "@/components/modal/modal-provider";
import { Button } from "@/components/ui/button";
import { ButtonGroup } from "@/components/ui/button-group";
import {
	Item,
	ItemActions,
	ItemContent,
	ItemDescription,
	ItemGroup,
	ItemTitle,
} from "@/components/ui/item";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import {
	createCustomerExport,
	customerExportsQueryOptions,
	getCustomerExportFile,
} from "@/server/api/customers";

interface ExportSpreadsheetsModalPayload {
	restaurantId: string;
}

export function ExportSpreadsheetsModal({
	payload: { restaurantId },
}: ModalContentProps<ExportSpreadsheetsModalPayload>) {
	const { data: exportsResponse } = useSuspenseQuery(
		customerExportsQueryOptions(restaurantId),
	);
	const [isGenerating, setIsGenerating] = useState(false);

	const exports = exportsResponse.data ?? [];

	const triggerDownload = async (
		response: Response,
		defaultFilename: string,
	) => {
		const blob = await response.blob();
		const url = window.URL.createObjectURL(blob);
		const a = document.createElement("a");
		a.href = url;

		const contentDisposition = response.headers.get("Content-Disposition");
		const filenameMatch = contentDisposition?.match(/filename="(.+)"/);
		a.download = filenameMatch ? filenameMatch[1] : defaultFilename;

		document.body.appendChild(a);
		a.click();
		window.URL.revokeObjectURL(url);
		document.body.removeChild(a);
	};

	const handleCreateNew = async (format: "csv" | "xlsx" = "xlsx") => {
		setIsGenerating(true);
		const toastId = toast.loading(
			`Generating ${format.toUpperCase()} export...`,
		);
		try {
			const response = await createCustomerExport(restaurantId, format);
			await triggerDownload(
				response as unknown as Response,
				`customers_export.${format}`,
			);
			toast.success("Export generated successfully!", { id: toastId });
		} catch (error) {
			console.error("Failed to generate export:", error);
			toast.error("Failed to generate export.", { id: toastId });
		} finally {
			setIsGenerating(false);
		}
	};

	const handleDownloadPast = async (
		exportId: number,
		format: "csv" | "xlsx",
	) => {
		const toastId = toast.loading(`Downloading ${format.toUpperCase()}...`);
		try {
			const response = await getCustomerExportFile(
				restaurantId,
				exportId,
				format,
			);
			await triggerDownload(
				response as unknown as Response,
				`customers_export_${exportId}.${format}`,
			);
			toast.success("Download started!", { id: toastId });
		} catch (error) {
			console.error("Failed to download export:", error);
			toast.error("Failed to download export.", { id: toastId });
		}
	};

	return (
		<div className="flex flex-col gap-4 py-2">
			<div className="flex flex-col items-start justify-between gap-4 px-1 sm:flex-row sm:items-center">
				<p className="text-muted-foreground text-sm">
					Generate a new snapshot of your customer database.
				</p>
				<Button
					variant="headerPrimary"
					onClick={() => handleCreateNew("xlsx")}
					disabled={isGenerating}
				>
					{isGenerating ? (
						<Loader2 className="mr-2 h-4 w-4 animate-spin" />
					) : (
						<FileSpreadsheet className="mr-2 h-4 w-4" />
					)}
					Create New Logs
				</Button>
			</div>

			<Separator />

			<div className="px-1">
				<h3 className="mb-2 font-semibold text-sm">Export History</h3>
				{exports.length === 0 ? (
					<div className="flex h-32 flex-col items-center justify-center rounded-lg border border-dashed text-muted-foreground">
						<p className="text-sm">No export history found.</p>
					</div>
				) : (
					<ScrollArea className="h-[400px] pr-4">
						<ItemGroup>
							{exports.map((exp) => (
								<Item key={exp.id}>
									<ItemContent>
										<ItemTitle className="text-sm">{exp.filename}</ItemTitle>
										<ItemDescription>
											{new Date(exp.created_at).toLocaleString()}
										</ItemDescription>
									</ItemContent>
									<ItemActions>
										<ButtonGroup>
											<Button
												variant="outline"
												size="sm"
												onClick={() => handleDownloadPast(exp.id, "xlsx")}
											>
												<Download className="mr-1 h-3 w-3" />
												XLSX
											</Button>
											<Button
												variant="outline"
												size="sm"
												onClick={() => handleDownloadPast(exp.id, "csv")}
											>
												CSV
											</Button>
										</ButtonGroup>
									</ItemActions>
								</Item>
							))}
						</ItemGroup>
					</ScrollArea>
				)}
			</div>
		</div>
	);
}
