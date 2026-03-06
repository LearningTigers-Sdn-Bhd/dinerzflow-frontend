import { useSuspenseQuery } from "@tanstack/react-query";
import {
	createContext,
	useCallback,
	useContext,
	useMemo,
	useState,
} from "react";
import { toast } from "sonner";
import { ConfirmModal } from "@/components/modal/confirm-modal";
import { useRestaurantPermissions } from "@/features/restaurants/hooks/use-restaurant-permissions";
import { useModal } from "@/hooks/use-modal";
import type { Restaurant } from "@/server/api/restaurants/schema";
import {
	sectionsQueryOptions,
	useCreateSectionMutation,
	useCreateTableMutation,
	useDeleteSectionMutation,
	useDeleteTableMutation,
	useUpdateSectionMutation,
	useUpdateTableMutation,
} from "@/server/api/table-planning";
import type {
	Section,
	SectionFormOutput,
	Table,
	TableFormOutput,
} from "@/server/api/table-planning/schema";
import { useCanvasControlStore } from "../control-store";
import { AddSectionModal } from "../modals/add-section-modal";
import { AddTableModal } from "../modals/add-table-modal";
import { useTablePlanningStore } from "../store";

interface TablePlanningContextValue {
	publicId: string;
	restaurant: Restaurant;
	permissions: ReturnType<typeof useRestaurantPermissions>;
	sections: Section[];
	activeSection: Section | undefined;

	// Inline dimension editing (toolbar-owned state, shared via context)
	editingWidth: number | null;
	editingHeight: number | null;
	setEditingWidth: (v: number | null) => void;
	setEditingHeight: (v: number | null) => void;

	// Mutation pending state for disabling buttons
	isUpdatingSection: boolean;

	// Section actions
	handleSectionChange: (id: string) => void;
	handleAddSection: () => void;
	handleRenameSection: (section: Section) => void;
	handleDeleteSection: (section: Section) => void;
	handleUpdateDimensions: () => Promise<void>;

	// Table layout actions
	handleAddTable: () => void;
	handleSave: () => Promise<void>;

	// Per-table popover actions
	handleEditTable: (table: Table) => void;
	handleDeleteTable: (table: Table) => void;
}

const TablePlanningContext = createContext<TablePlanningContextValue | null>(
	null,
);

export function useTablePlanning() {
	const ctx = useContext(TablePlanningContext);
	if (!ctx) {
		throw new Error(
			"useTablePlanning must be used within a TablePlanningProvider",
		);
	}
	return ctx;
}

interface TablePlanningProviderProps {
	publicId: string;
	restaurant: Restaurant;
	children: React.ReactNode;
}

export function TablePlanningProvider({
	publicId,
	restaurant,
	children,
}: TablePlanningProviderProps) {
	const { open, close } = useModal();
	const permissions = useRestaurantPermissions(restaurant);

	// Selective subscriptions — each slice only re-renders the provider when
	// its specific value changes. Actions (setActiveSection, setEditMode,
	// clearPendingChanges) are stable Zustand refs; they are read via
	// getState() at call sites so they don't need to be subscribed to here.
	const activeSectionId = useTablePlanningStore((s) => s.activeSectionId);
	const isEditMode = useTablePlanningStore((s) => s.isEditMode);
	const pendingChanges = useTablePlanningStore((s) => s.pendingChanges);

	const [editingWidth, setEditingWidth] = useState<number | null>(null);
	const [editingHeight, setEditingHeight] = useState<number | null>(null);

	const { data: sectionsData } = useSuspenseQuery(
		sectionsQueryOptions(publicId),
	);
	const sections = sectionsData.data;
	const activeSection = sections.find((s) => s.public_id === activeSectionId);

	// Mutations
	const createSection = useCreateSectionMutation(publicId);
	const updateSection = useUpdateSectionMutation(publicId);
	const deleteSection = useDeleteSectionMutation(publicId);
	const createTable = useCreateTableMutation(publicId);
	const updateTable = useUpdateTableMutation(publicId);
	const deleteTable = useDeleteTableMutation(publicId);

	// ── Section actions ────────────────────────────────────────────────────────

	const handleSectionChange = useCallback(
		(id: string) => {
			const hasUnsavedChanges = Object.keys(pendingChanges).length > 0;

			if (isEditMode && hasUnsavedChanges) {
				open({
					title: "Unsaved Changes",
					description:
						"You have unsaved layout changes. Switching sections will discard them. Continue?",
					Content: ConfirmModal,
					payload: {
						onConfirm: () => {
							useTablePlanningStore.getState().clearPendingChanges();
							useCanvasControlStore.getState().resetViewport();
							useTablePlanningStore.getState().setActiveSection(id);
							setEditingWidth(null);
							setEditingHeight(null);
						},
					},
				});
				return;
			}
			useCanvasControlStore.getState().resetViewport();
			useTablePlanningStore.getState().setActiveSection(id);
			setEditingWidth(null);
			setEditingHeight(null);
		},
		[isEditMode, pendingChanges, open],
	);

	const handleAddSection = useCallback(() => {
		open({
			title: "Add New Section",
			description: "Create a new area for your restaurant layout.",
			Content: AddSectionModal,
			payload: {
				onSubmit: async (values: SectionFormOutput) => {
					try {
						const result = await createSection.mutateAsync(values);
						toast.success("Section created");
						useCanvasControlStore.getState().resetViewport();
						useTablePlanningStore
							.getState()
							.setActiveSection(result.data.public_id);
						setEditingWidth(null);
						setEditingHeight(null);
						close();
					} catch {
						toast.error("Failed to create section");
					}
				},
			},
		});
	}, [open, close, createSection]);

	const handleRenameSection = useCallback(
		(section: Section) => {
			open({
				title: "Edit Section",
				description: `Configure "${section.name}" section.`,
				Content: AddSectionModal,
				payload: {
					initialData: {
						name: section.name,
						width: section.width,
						height: section.height,
					},
					onSubmit: async (values: SectionFormOutput) => {
						try {
							await updateSection.mutateAsync({
								id: section.public_id,
								values,
							});
							toast.success("Section updated");
							close();
						} catch {
							toast.error("Failed to update section");
						}
					},
				},
			});
		},
		[open, close, updateSection],
	);

	const handleDeleteSection = useCallback(
		(section: Section) => {
			open({
				title: "Delete Section?",
				description: `Are you sure you want to delete "${section.name}"? All tables in this section will also be deleted.`,
				Content: ConfirmModal,
				payload: {
					variant: "destructive",
					confirmLabel: "Delete",
					onConfirm: async () => {
						try {
							await deleteSection.mutateAsync(section.public_id);
							toast.success("Section deleted");
							if (activeSectionId === section.public_id) {
								useTablePlanningStore.getState().setActiveSection(null);
								setEditingWidth(null);
								setEditingHeight(null);
							}
						} catch {
							toast.error("Failed to delete section");
						}
					},
				},
			});
		},
		[open, deleteSection, activeSectionId],
	);

	const handleUpdateDimensions = useCallback(async () => {
		if (!activeSection) return;

		try {
			await updateSection.mutateAsync({
				id: activeSection.public_id,
				values: {
					name: activeSection.name,
					width: editingWidth ?? activeSection.width,
					height: editingHeight ?? activeSection.height,
				},
			});
			toast.success("Canvas size updated");
			setEditingWidth(null);
			setEditingHeight(null);
		} catch {
			toast.error("Failed to update canvas size");
		}
	}, [activeSection, editingWidth, editingHeight, updateSection]);

	// ── Table actions ──────────────────────────────────────────────────────────

	const handleAddTable = useCallback(() => {
		if (!activeSectionId) {
			toast.error("Please select a section first");
			return;
		}

		open({
			title: "Add New Table",
			description: "Place a new table in the current section.",
			Content: AddTableModal,
			payload: {
				onSubmit: async (values: TableFormOutput) => {
					try {
						await createTable.mutateAsync({
							sectionId: activeSectionId,
							values,
						});
						toast.success("Table added");
						close();
					} catch {
						toast.error("Failed to add table");
					}
				},
			},
		});
	}, [activeSectionId, open, close, createTable]);

	const handleSave = useCallback(async () => {
		const changes = Object.values(pendingChanges);
		if (changes.length === 0) {
			useTablePlanningStore.getState().setEditMode(false);
			return;
		}

		if (!activeSectionId) return;

		const toastId = toast.loading("Saving layout...");

		const results = await Promise.allSettled(
			changes.map((c) =>
				updateTable.mutateAsync({
					sectionId: activeSectionId,
					id: c.id,
					values: { pos_x: c.pos_x, pos_y: c.pos_y },
				}),
			),
		);

		const failedIds = results.reduce<number[]>((acc, result, i) => {
			if (result.status === "rejected") acc.push(changes[i].id);
			return acc;
		}, []);

		const successCount = results.length - failedIds.length;

		if (failedIds.length === 0) {
			toast.success("Layout saved successfully", { id: toastId });
			useTablePlanningStore.getState().clearPendingChanges();
			useTablePlanningStore.getState().setEditMode(false);
		} else if (successCount > 0) {
			// Partial success — clear only the tables that were saved
			toast.warning(
				`Saved ${successCount} table${successCount !== 1 ? "s" : ""}. Failed to save ${failedIds.length} table${failedIds.length !== 1 ? "s" : ""} — please retry.`,
				{ id: toastId },
			);
			// Remove only the successfully persisted changes from pending state
			const remainingChanges = Object.fromEntries(
				failedIds.map((id) => [id, pendingChanges[id]]),
			);
			useTablePlanningStore.setState({ pendingChanges: remainingChanges });
		} else {
			toast.error("Failed to save layout", { id: toastId });
		}
	}, [pendingChanges, activeSectionId, updateTable]);

	// ── Per-table popover actions ──────────────────────────────────────────────

	const handleEditTable = useCallback(
		(table: Table) => {
			if (!activeSectionId) return;

			open({
				title: "Edit Table",
				description: "Update table details and configuration.",
				Content: AddTableModal,
				payload: {
					initialData: {
						table_number: table.table_number,
						capacity: table.capacity,
						shape: table.shape,
						pos_x: table.pos_x,
						pos_y: table.pos_y,
						maintenance_status: table.maintenance_status,
					},
					onSubmit: async (values: TableFormOutput) => {
						try {
							await updateTable.mutateAsync({
								sectionId: activeSectionId,
								id: table.id,
								values,
							});
							toast.success("Table updated");
							close();
						} catch {
							toast.error("Failed to update table");
						}
					},
				},
			});
		},
		[activeSectionId, open, close, updateTable],
	);

	const handleDeleteTable = useCallback(
		(table: Table) => {
			if (!activeSectionId) return;

			open({
				title: "Delete Table?",
				description: `Are you sure you want to delete Table ${table.table_number}? This cannot be undone.`,
				Content: ConfirmModal,
				payload: {
					variant: "destructive",
					confirmLabel: "Delete",
					onConfirm: async () => {
						try {
							await deleteTable.mutateAsync({
								sectionId: activeSectionId,
								id: table.id,
							});
							useTablePlanningStore.getState().selectTable(null);
							toast.success("Table deleted");
						} catch {
							toast.error("Failed to delete table");
						}
					},
				},
			});
		},
		[activeSectionId, open, deleteTable],
	);

	const value = useMemo<TablePlanningContextValue>(
		() => ({
			publicId,
			restaurant,
			permissions,
			sections,
			activeSection,
			editingWidth,
			editingHeight,
			setEditingWidth,
			setEditingHeight,
			isUpdatingSection: updateSection.isPending,
			handleSectionChange,
			handleAddSection,
			handleRenameSection,
			handleDeleteSection,
			handleUpdateDimensions,
			handleAddTable,
			handleSave,
			handleEditTable,
			handleDeleteTable,
		}),
		[
			publicId,
			restaurant,
			permissions,
			sections,
			activeSection,
			editingWidth,
			editingHeight,
			updateSection.isPending,
			handleSectionChange,
			handleAddSection,
			handleRenameSection,
			handleDeleteSection,
			handleUpdateDimensions,
			handleAddTable,
			handleSave,
			handleEditTable,
			handleDeleteTable,
		],
	);

	return (
		<TablePlanningContext.Provider value={value}>
			{children}
		</TablePlanningContext.Provider>
	);
}
