import { create } from "zustand";

export type BreadcrumbListItem = {
	label: string;
	link?: string | null;
};

type BreadcrumbEntry = {
	id: string;
	items: BreadcrumbListItem[];
};

type BreadcrumbState = {
	entries: BreadcrumbEntry[];
	registerBreadcrumbs: (id: string, items: BreadcrumbListItem[]) => void;
	unregisterBreadcrumbs: (id: string) => void;
};

export const useBreadcrumbStore = create<BreadcrumbState>((set) => ({
	entries: [],
	registerBreadcrumbs: (id, items) =>
		set((state) => {
			const existing = state.entries.find((entry) => entry.id === id);
			if (
				existing &&
				JSON.stringify(existing.items) === JSON.stringify(items)
			) {
				return state;
			}
			return {
				entries: [
					...state.entries.filter((entry) => entry.id !== id),
					{ id, items },
				],
			};
		}),
	unregisterBreadcrumbs: (id) =>
		set((state) => ({
			entries: state.entries.filter((entry) => entry.id !== id),
		})),
}));

export const useBreadcrumbsList = () => {
	const entries = useBreadcrumbStore((state) => state.entries);
	return entries.at(-1)?.items ?? [];
};
