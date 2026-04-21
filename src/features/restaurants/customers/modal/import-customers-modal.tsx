import {
	AlertCircle,
	CheckCircle2,
	ChevronLeft,
	ChevronRight,
	FileUp,
	Loader2,
	Upload,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import type { ModalContentProps } from "@/components/modal/modal-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import {
	type CustomerImportAction,
	type CustomerImportResponse,
	type CustomerImportValidation,
	importCustomers,
	validateImportCustomers,
} from "@/server/api/customers";

interface ImportCustomersModalPayload {
	restaurantId: string;
}

type ImportState = "upload" | "prepare" | "finish";

type ErrorWithResponse = Error & {
	response?: {
		json: () => Promise<{ message?: string; error?: string }>;
	};
};

export function ImportCustomersModal({
	payload: { restaurantId },
	close,
}: ModalContentProps<ImportCustomersModalPayload>) {
	const [state, setState] = useState<ImportState>("upload");
	const [file, setFile] = useState<File | null>(null);
	const [isValidating, setIsValidating] = useState(false);
	const [isImporting, setIsImporting] = useState(false);
	const [validationResult, setValidationResult] =
		useState<CustomerImportValidation | null>(null);
	const [importResult, setImportResult] =
		useState<CustomerImportResponse | null>(null);
	const [selectedIds, setSelectedIds] = useState<string[]>([]);
	const [includeNew, setIncludeNew] = useState(true);

	const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		if (e.target.files?.[0]) {
			setFile(e.target.files[0]);
		}
	};

	const handleValidate = async () => {
		if (!file) return;
		setIsValidating(true);
		try {
			const result = await validateImportCustomers(restaurantId, file);
			setValidationResult(result);
			setSelectedIds(result.modify.map((m) => m.id as string));
			setState("prepare");
		} catch (error: unknown) {
			console.error("Validation failed:", error);
			let message = "Failed to validate spreadsheet.";
			if (error instanceof Error) {
				message = error.message;
				const kyError = error as ErrorWithResponse;
				if (kyError.response) {
					const json = await kyError.response.json();
					message = json.message || json.error || message;
				}
			}
			toast.error(message);
		} finally {
			setIsValidating(false);
		}
	};

	const handleImport = async (
		actionType: CustomerImportAction["action_type"],
	) => {
		if (!validationResult) return;
		setIsImporting(true);
		try {
			const result = await importCustomers(restaurantId, {
				action_type: actionType,
				new_entries: validationResult.new,
				modify_entries: validationResult.modify,
				selected_ids: selectedIds,
				include_new: includeNew,
			});
			setImportResult(result);
			setState("finish");
		} catch (error) {
			console.error("Import failed:", error);
			toast.error("Failed to import customers.");
		} finally {
			setIsImporting(false);
		}
	};

	const toggleSelection = (id: string) => {
		setSelectedIds((prev) =>
			prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id],
		);
	};

	return (
		<div className="flex flex-col gap-4">
			<div className="min-h-[400px]">
				{state === "upload" && (
					<div className="flex flex-col items-center justify-center py-12">
						<div
							className={cn(
								"group relative flex w-full max-w-md flex-col items-center justify-center rounded-xl border-2 border-dashed p-12 transition-colors",
								file
									? "border-primary bg-primary/5"
									: "border-muted-foreground/25 hover:border-primary/50",
							)}
						>
							<input
								type="file"
								className="absolute inset-0 cursor-pointer opacity-0"
								accept=".csv,.xlsx"
								onChange={handleFileChange}
							/>
							<div className="flex flex-col items-center text-center">
								{file ? (
									<>
										<FileUp className="mb-4 h-12 w-12 text-primary" />
										<p className="font-semibold">{file.name}</p>
										<p className="text-muted-foreground text-sm">
											{(file.size / 1024).toFixed(2)} KB
										</p>
									</>
								) : (
									<>
										<Upload className="mb-4 h-12 w-12 text-muted-foreground transition-transform group-hover:-translate-y-1" />
										<p className="font-semibold">Click or drag to upload</p>
										<p className="text-muted-foreground text-sm">
											Support CSV or XLSX spreadsheet
										</p>
									</>
								)}
							</div>
						</div>
					</div>
				)}

				{state === "prepare" && validationResult && (
					<div className="space-y-4">
						{validationResult.new.length === 0 &&
							validationResult.modify.length === 0 &&
							validationResult.no_change.length === 0 && (
								<div className="flex items-start gap-3 rounded-lg border border-destructive/50 bg-destructive/10 p-4 text-destructive">
									<AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
									<div className="text-sm">
										<p className="font-semibold">
											Could not parse spreadsheet.
										</p>
										<p className="opacity-90">
											The file might be empty or formatted incorrectly. Please
											check the headers and try again.
										</p>
									</div>
								</div>
							)}
						{validationResult.new.length === 0 &&
							validationResult.modify.length === 0 &&
							validationResult.no_change.length > 0 && (
								<div className="flex items-start gap-3 rounded-lg border border-warning/50 bg-warning/10 p-4 text-warning">
									<AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
									<div className="text-sm">
										<p className="font-semibold">No changes detected.</p>
										<p className="opacity-90">
											All records in the spreadsheet already exist and are
											identical to the database.
										</p>
									</div>
								</div>
							)}
						<Tabs
							defaultValue={
								validationResult.modify.length > 0
									? "modify"
									: validationResult.new.length > 0
										? "new"
										: "no_change"
							}
						>
							<TabsList className="w-full justify-start">
								<TabsTrigger value="modify" className="gap-2">
									Modified
									<Badge variant="warning">
										{validationResult.modify.length}
									</Badge>
								</TabsTrigger>
								<TabsTrigger value="new" className="gap-2">
									New Entries
									<Badge variant="success">{validationResult.new.length}</Badge>
								</TabsTrigger>
								<TabsTrigger value="no_change" className="gap-2">
									Unchanged
									<Badge variant="outline">
										{validationResult.no_change.length}
									</Badge>
								</TabsTrigger>
							</TabsList>

							<TabsContent value="modify" className="mt-4">
								<div className="mb-2 flex items-center justify-between">
									<p className="text-muted-foreground text-sm">
										Select which records you want to update.
									</p>
									<Button
										variant="ghost"
										size="sm"
										onClick={() =>
											setSelectedIds(
												selectedIds.length === validationResult.modify.length
													? []
													: validationResult.modify.map((m) => m.id as string),
											)
										}
									>
										{selectedIds.length === validationResult.modify.length
											? "Deselect All"
											: "Select All"}
									</Button>
								</div>
								<ScrollArea className="h-[350px] pr-4">
									<ItemGroup>
										{validationResult.modify.map((m) => (
											<Item key={m.id} className="items-start gap-4">
												<Checkbox
													checked={selectedIds.includes(m.id as string)}
													onCheckedChange={() =>
														toggleSelection(m.id as string)
													}
													className="mt-1"
												/>
												<ItemContent>
													<ItemTitle className="text-sm">
														{m.current_name}
														{m.data.Name !== m.current_name && (
															<span className="ml-2 font-normal text-muted-foreground">
																(Rename to: {m.data.Name})
															</span>
														)}
													</ItemTitle>
													<ItemDescription className="space-y-1">
														{Object.entries(m.diff || {}).map(
															([field, values]) => (
																<div
																	key={field}
																	className="flex flex-wrap items-center gap-1 text-xs"
																>
																	<span className="font-medium text-foreground">
																		{field}:
																	</span>
																	<span className="text-muted-foreground line-through">
																		{String(values.old || "Empty")}
																	</span>
																	<ChevronRight className="h-3 w-3" />
																	<span className="font-semibold text-warning">
																		{String(values.new || "Empty")}
																	</span>
																</div>
															),
														)}
													</ItemDescription>
												</ItemContent>
											</Item>
										))}
									</ItemGroup>
								</ScrollArea>
							</TabsContent>

							<TabsContent value="new" className="mt-4">
								<div className="mb-4 flex items-center gap-2">
									<Checkbox
										id="include-new"
										checked={includeNew}
										onCheckedChange={(checked) => setIncludeNew(!!checked)}
									/>
									<label htmlFor="include-new" className="font-medium text-sm">
										Include all new entries in the import
									</label>
								</div>
								<ScrollArea className="h-[350px] pr-4">
									<ItemGroup>
										{validationResult.new.map((n) => (
											<Item key={n.index}>
												<ItemContent>
													<ItemTitle className="text-sm">
														{n.data.Name}
													</ItemTitle>
													<ItemDescription className="text-xs">
														{n.data.Email} | {n.data.Phone}
													</ItemDescription>
												</ItemContent>
												<ItemActions>
													<Badge variant="success">New</Badge>
												</ItemActions>
											</Item>
										))}
									</ItemGroup>
								</ScrollArea>
							</TabsContent>

							<TabsContent value="no_change" className="mt-4">
								<ScrollArea className="h-[350px] pr-4">
									<ItemGroup>
										{validationResult.no_change.map((nc) => (
											<Item key={nc.id}>
												<ItemContent>
													<ItemTitle className="text-sm">
														{nc.data.Name}
													</ItemTitle>
													<ItemDescription className="text-xs">
														Identical to existing record
													</ItemDescription>
												</ItemContent>
												<ItemActions>
													<Badge variant="outline">Unchanged</Badge>
												</ItemActions>
											</Item>
										))}
									</ItemGroup>
								</ScrollArea>
							</TabsContent>
						</Tabs>
					</div>
				)}

				{state === "finish" && importResult && (
					<div className="flex flex-col items-center justify-center py-12 text-center">
						<CheckCircle2 className="mb-6 h-20 w-20 text-success" />
						<h2 className="mb-2 font-bold text-2xl">Import Completed!</h2>
						<p className="text-muted-foreground">
							Successfully processed the customer spreadsheet.
						</p>
						<div className="mt-8 flex gap-8">
							<div className="flex flex-col">
								<span className="font-bold text-3xl">
									{importResult.created_count}
								</span>
								<span className="text-muted-foreground text-sm">Created</span>
							</div>
							<Separator orientation="vertical" className="h-12" />
							<div className="flex flex-col">
								<span className="font-bold text-3xl">
									{importResult.updated_count}
								</span>
								<span className="text-muted-foreground text-sm">Updated</span>
							</div>
						</div>
					</div>
				)}
			</div>

			<Separator />

			{/* Footer */}
			<div className="flex items-center justify-between py-2">
				{state === "upload" && (
					<>
						<Button variant="ghost" onClick={close}>
							Cancel
						</Button>
						<Button onClick={handleValidate} disabled={!file || isValidating}>
							{isValidating && (
								<Loader2 className="mr-2 h-4 w-4 animate-spin" />
							)}
							Next
							{!isValidating && <ChevronRight className="ml-2 h-4 w-4" />}
						</Button>
					</>
				)}

				{state === "prepare" && (
					<>
						<Button variant="ghost" onClick={() => setState("upload")}>
							<ChevronLeft className="mr-2 h-4 w-4" />
							Previous
						</Button>
						<div className="flex gap-2">
							<Button
								variant="outline"
								onClick={() => handleImport("create_only")}
								disabled={isImporting || validationResult?.new.length === 0}
							>
								Create Only
							</Button>
							<Button
								variant="outline"
								onClick={() => handleImport("save_selected")}
								disabled={
									isImporting || (selectedIds.length === 0 && !includeNew)
								}
							>
								Save (Selected)
							</Button>
							<Button
								onClick={() => handleImport("save_all")}
								disabled={isImporting}
							>
								{isImporting && (
									<Loader2 className="mr-2 h-4 w-4 animate-spin" />
								)}
								Save All
							</Button>
						</div>
					</>
				)}

				{state === "finish" && (
					<Button className="w-full" onClick={close}>
						Finish
					</Button>
				)}
			</div>
		</div>
	);
}
