import { create } from "zustand";

const MIN_SCALE = 0.5;
const MAX_SCALE = 3.0;

interface ReservationsCanvasState {
	scale: number;
	offsetX: number;
	offsetY: number;

	setScale: (scale: number) => void;
	setOffset: (x: number, y: number) => void;
	resetViewport: () => void;
}

export const useReservationsCanvasStore = create<ReservationsCanvasState>(
	(set) => ({
		scale: 1,
		offsetX: 0,
		offsetY: 0,

		setScale: (scale) =>
			set({ scale: Math.min(MAX_SCALE, Math.max(MIN_SCALE, scale)) }),

		setOffset: (x, y) => set({ offsetX: x, offsetY: y }),

		resetViewport: () => set({ scale: 1, offsetX: 0, offsetY: 0 }),
	}),
);

export { MIN_SCALE, MAX_SCALE };
