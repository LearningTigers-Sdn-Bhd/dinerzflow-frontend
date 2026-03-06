import { create } from "zustand";

const MIN_SCALE = 0.25;
const MAX_SCALE = 3.0;

interface CanvasControlState {
	scale: number;
	offsetX: number;
	offsetY: number;

	// Actions
	setScale: (scale: number) => void;
	setOffset: (x: number, y: number) => void;
	resetViewport: () => void;
}

export const useCanvasControlStore = create<CanvasControlState>((set) => ({
	scale: 1,
	offsetX: 0,
	offsetY: 0,

	setScale: (scale) =>
		set({ scale: Math.min(MAX_SCALE, Math.max(MIN_SCALE, scale)) }),

	setOffset: (x, y) => set({ offsetX: x, offsetY: y }),

	resetViewport: () => set({ scale: 1, offsetX: 0, offsetY: 0 }),
}));

export { MIN_SCALE, MAX_SCALE };
