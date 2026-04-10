import {
	ChevronDown,
	Edit2,
	Info,
	Pencil,
	Plus,
	Save,
	Trash2,
	X,
} from "lucide-react";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { NumberInput } from "@/components/ui/number-input";
import {
	Tooltip,
	TooltipContent,
	TooltipProvider,
	TooltipTrigger,
} from "@/components/ui/tooltip";
import { formatDimensions } from "@/lib/dimension-converter";
import { cn } from "@/lib/utils";
import type { Section } from "@/server/api/table-planning/schema";
import { useTablePlanning } from "../context/table-planning-context";
import { useTablePlanningStore } from "../store";

export function PlanningToolbar() {
	const {
		permissions,
		sections,
		activeSection,
		editingWidth,
		editingHeight,
		setEditingWidth,
		setEditingHeight,
		isUpdatingSection,
		handleSectionChange,
		handleAddSection,
		handleRenameSection,
		handleDeleteSection,
		handleUpdateDimensions,
		handleAddTable,
		handleSave,
	} = useTablePlanning();

	const { isEditMode, setActiveSection, clearPendingChanges, setEditMode } =
		useTablePlanningStore();

	const firstSectionId = sections[0]?.public_id ?? null;

	// Auto-select the first section once when sections first load. We guard with
	// getState() so this never re-fires just because activeSectionId changed —
	// only fires when firstSectionId transitions from null → a value. This avoids
	// the rerender-derived-state-no-effect anti-pattern of depending on both the
	// value being set and the trigger simultaneously.
	useEffect(() => {
		if (!firstSectionId) return;
		if (!useTablePlanningStore.getState().activeSectionId) {
			setActiveSection(firstSectionId);
		}
	}, [firstSectionId, setActiveSection]);

	const widthDims = activeSection
		? formatDimensions(editingWidth ?? activeSection.width)
		: null;
	const heightDims = activeSection
		? formatDimensions(editingHeight ?? activeSection.height)
		: null;

	const showDims =
		activeSection && permissions.canManageSections && widthDims && heightDims;

	// ── Shared pieces ──────────────────────────────────────────────────────────

	const addButtons = (
		<div className="flex items-center gap-2">
			{permissions.canManageSections && (
				<Button variant="outline" size="sm" onClick={handleAddSection}>
					<Plus className="mr-1.5 size-4" />
					Section
				</Button>
			)}
			{sections.length > 0 && permissions.canManageTables && (
				<Button variant="outline" size="sm" onClick={handleAddTable}>
					<Plus className="mr-1.5 size-4" />
					Table
				</Button>
			)}
		</div>
	);

	const sectionDropdown = (
		<div
			className={cn(
				"transition-opacity",
				sections.length === 0 && "pointer-events-none opacity-0",
			)}
		>
			<DropdownMenu>
				<DropdownMenuTrigger
					render={
						<Button
							variant="outline"
							className="w-full justify-between sm:w-auto sm:min-w-[200px]"
						/>
					}
				>
					{activeSection?.name || "Select Section"}
					<ChevronDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
				</DropdownMenuTrigger>
				<DropdownMenuContent className="w-56" align="start">
					{sections.map((s: Section) => (
						<div key={s.public_id} className="flex items-center">
							<DropdownMenuItem
								className="flex-1"
								onClick={() => handleSectionChange(s.public_id)}
							>
								{s.name}
							</DropdownMenuItem>
							{(permissions.canManageSections ||
								permissions.canDeleteSection) && (
								<>
									<DropdownMenuSeparator
										orientation="vertical"
										className="h-4"
									/>
									<div className="flex px-1">
										{permissions.canManageSections && (
											<Button
												variant="ghost"
												size="icon"
												className="h-8 w-8 text-muted-foreground hover:text-foreground"
												onClick={(e) => {
													e.stopPropagation();
													handleRenameSection(s);
												}}
											>
												<Pencil className="h-3.5 w-3.5" />
											</Button>
										)}
										{permissions.canDeleteSection && (
											<Button
												variant="ghost"
												size="icon"
												className="h-8 w-8 text-muted-foreground hover:text-destructive"
												onClick={(e) => {
													e.stopPropagation();
													handleDeleteSection(s);
												}}
											>
												<Trash2 className="h-3.5 w-3.5" />
											</Button>
										)}
									</div>
								</>
							)}
						</div>
					))}
				</DropdownMenuContent>
			</DropdownMenu>
		</div>
	);

	const dimInputs = showDims ? (
		<div className="flex items-center gap-2">
			<label
				htmlFor="width-input"
				className="font-medium text-muted-foreground text-xs"
			>
				W
			</label>
			<NumberInput
				id="width-input"
				variant="int"
				min={100}
				value={editingWidth ?? activeSection.width}
				onChange={setEditingWidth}
				className="w-28"
			/>
			<label
				htmlFor="height-input"
				className="font-medium text-muted-foreground text-xs"
			>
				H
			</label>
			<NumberInput
				id="height-input"
				variant="int"
				min={100}
				value={editingHeight ?? activeSection.height}
				onChange={setEditingHeight}
				className="w-28"
			/>
			{(editingWidth !== null || editingHeight !== null) && (
				<Button
					size="sm"
					variant="outline"
					className="h-9 px-2"
					onClick={handleUpdateDimensions}
					disabled={isUpdatingSection}
				>
					<Save className="size-3.5" />
				</Button>
			)}
			<TooltipProvider delay={200}>
				<Tooltip>
					<TooltipTrigger
						render={
							<button
								type="button"
								className="p-1.5 text-muted-foreground transition-colors hover:text-foreground"
								aria-label="Canvas size help"
							>
								<Info className="size-4" />
							</button>
						}
					/>
					<TooltipContent side="bottom" className="max-w-xs">
						<div className="space-y-1 text-sm">
							<p className="font-medium">Canvas dimensions</p>
							<div>
								<p className="text-muted-foreground text-xs">Width:</p>
								<p>
									{editingWidth ?? activeSection.width}px ≈ {widthDims.cm}cm ·{" "}
									{widthDims.in}in · {widthDims.m}m
								</p>
							</div>
							<div>
								<p className="text-muted-foreground text-xs">Height:</p>
								<p>
									{editingHeight ?? activeSection.height}px ≈ {heightDims.cm}cm
									· {heightDims.in}in · {heightDims.m}m
								</p>
							</div>
							<p className="mt-1 text-muted-foreground text-xs">
								Based on 96 DPI screen
							</p>
						</div>
					</TooltipContent>
				</Tooltip>
			</TooltipProvider>
		</div>
	) : null;

	const editButtons = (
		<>
			{sections.length > 0 &&
				permissions.canManageTables &&
				(!isEditMode ? (
					<Button size="sm" onClick={() => setEditMode(true)}>
						<Edit2 className="mr-2 size-4" />
						Placement
					</Button>
				) : (
					<>
						<Button
							variant="ghost"
							size="sm"
							onClick={() => {
								clearPendingChanges();
								setEditMode(false);
							}}
						>
							<X className="mr-2 size-4" />
							Cancel
						</Button>
						<Button
							size="sm"
							className="bg-green-600 hover:bg-green-700"
							onClick={handleSave}
						>
							<Save className="mr-2 size-4" />
							Save
						</Button>
					</>
				))}
		</>
	);

	const divider = <div className="mx-1 h-6 w-px shrink-0 bg-border" />;

	return (
		<div className="rounded-xl border-2 border-dashed bg-muted/20 px-3 py-2.5">
			{/* ══ MOBILE < sm ═══════════════════════════════════════════════════════ */}
			<div className="flex flex-col gap-2 sm:hidden">
				{(permissions.canManageSections || permissions.canManageTables) &&
					addButtons}
				{sections.length > 0 && sectionDropdown}
				{sections.length > 0 &&
					permissions.canManageTables &&
					(!isEditMode ? (
						<Button
							size="sm"
							className="w-full"
							onClick={() => setEditMode(true)}
						>
							<Edit2 className="mr-2 size-4" />
							Placement
						</Button>
					) : (
						<div className="grid grid-cols-2 gap-2">
							<Button
								variant="outline"
								size="sm"
								onClick={() => {
									clearPendingChanges();
									setEditMode(false);
								}}
							>
								<X className="mr-2 size-4" />
								Cancel
							</Button>
							<Button
								size="sm"
								className="bg-green-600 hover:bg-green-700"
								onClick={handleSave}
							>
								<Save className="mr-2 size-4" />
								Save
							</Button>
						</div>
					))}
			</div>

			{/* ══ TABLET sm–2xl ═════════════════════════════════════════════════════ */}
			<div className="hidden flex-col gap-2 sm:flex 2xl:hidden">
				{/* Row 1: add buttons + section dropdown */}
				<div className="flex items-center gap-2">
					{addButtons}
					{(permissions.canManageSections || permissions.canManageTables) &&
						divider}
					{sectionDropdown}
				</div>
				{/* Row 2: W/H inputs */}
				{showDims && dimInputs}
				{/* Row 3: edit/save buttons — right-aligned */}
				{sections.length > 0 && permissions.canManageTables && (
					<div className="flex items-center justify-end gap-2">
						{editButtons}
					</div>
				)}
			</div>

			{/* ══ DESKTOP 2xl+ ══════════════════════════════════════════════════════ */}
			<div className="hidden items-center gap-2 2xl:flex">
				{addButtons}
				{(permissions.canManageSections || permissions.canManageTables) &&
					divider}
				<div
					className={cn(
						"flex items-center gap-2 transition-opacity",
						sections.length === 0 && "pointer-events-none opacity-0",
					)}
				>
					{sectionDropdown}
					{showDims && (
						<>
							{divider}
							{dimInputs}
						</>
					)}
				</div>
				<div className="ml-auto flex items-center gap-2">{editButtons}</div>
			</div>
		</div>
	);
}
