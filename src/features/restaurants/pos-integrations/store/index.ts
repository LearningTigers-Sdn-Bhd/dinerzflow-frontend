import { create } from "zustand";

interface PosSyncState {
	isSyncing: boolean;
	syncProgress: number;
	lastSyncResult: "success" | "error" | null;
	setSyncing: (isSyncing: boolean) => void;
	setSyncProgress: (progress: number) => void;
	setSyncResult: (result: "success" | "error" | null) => void;
}

export const usePosSyncStore = create<PosSyncState>((set) => ({
	isSyncing: false,
	syncProgress: 0,
	lastSyncResult: null,
	setSyncing: (isSyncing) => set({ isSyncing }),
	setSyncProgress: (syncProgress) => set({ syncProgress }),
	setSyncResult: (lastSyncResult) => set({ lastSyncResult }),
}));
