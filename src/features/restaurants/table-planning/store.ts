import { create } from "zustand";

interface PendingTableUpdate {
	id: number;
	pos_x: number;
	pos_y: number;
}

interface Coords {
	x: number;
	y: number;
}

interface TablePlanningState {
	activeSectionId: string | null;
	isEditMode: boolean;
	selectedTableId: number | null;
	selectedTableCoords: Coords | null;
	pendingChanges: Record<number, PendingTableUpdate>;

	// Actions
	setActiveSection: (id: string | null) => void;
	setEditMode: (enabled: boolean) => void;
	selectTable: (id: number | null, coords?: Coords | null) => void;
	updateTablePosition: (id: number, x: number, y: number) => void;
	clearPendingChanges: () => void;
	reset: () => void;
}

export const useTablePlanningStore = create<TablePlanningState>((set) => ({
	activeSectionId: null,
	isEditMode: false,
	selectedTableId: null,
	selectedTableCoords: null,
	pendingChanges: {},

	setActiveSection: (id) => {
		set({
			activeSectionId: id,
			selectedTableId: null,
			selectedTableCoords: null,
		});
	},
	setEditMode: (enabled) =>
		set({
			isEditMode: enabled,
			selectedTableId: null,
			selectedTableCoords: null,
		}),
	selectTable: (id, coords = null) =>
		set({ selectedTableId: id, selectedTableCoords: coords }),

	updateTablePosition: (id, x, y) =>
		set((state) => ({
			pendingChanges: {
				...state.pendingChanges,
				[id]: { id, pos_x: x, pos_y: y },
			},
		})),

	clearPendingChanges: () => set({ pendingChanges: {} }),

	reset: () =>
		set({
			activeSectionId: null,
			isEditMode: false,
			selectedTableId: null,
			selectedTableCoords: null,
			pendingChanges: {},
		}),
}));
