import type { Row, RowData, Table } from "@tanstack/react-table";
import { createContext, useContext } from "react";

declare module "@tanstack/react-table" {
	// eslint-disable-next-line @typescript-eslint/no-unused-vars
	interface ColumnMeta<TData extends RowData, TValue> {
		sticky?: "left" | "right";
		title?: string;
	}
}

export interface DataTableBulkActionContext<TData> {
	table: Table<TData>;
	selectedRows: Row<TData>[];
	selectedItems: TData[];
	selectedIds: string[];
}

export interface DataTableBulkAction<TData = unknown> {
	id: string;
	label: string;
	variant?: "default" | "outline" | "destructive" | "secondary" | "ghost";
	className?: string;
	onClick(context: DataTableBulkActionContext<TData>): void | Promise<void>;
	when?(context: DataTableBulkActionContext<TData>): boolean;
}

export interface DataTableConfig<TData = unknown> {
	search?: {
		columnId: string;
		placeholder?: string;
		debounceMs?: number;
	};
	filters?: {
		columnId: string;
		title: string;
		variant?: "single" | "multiple";
		options: {
			label: string;
			value: string;
			icon?: React.ComponentType<{ className?: string }>;
		}[];
	}[];
	sorts?: {
		columnId: string;
		label: string;
	}[];
	skeleton?: {
		rows?: number;
		columns?: number;
		cards?: number;
		searchWidth?: string;
		filterCount?: number;
	};
	empty?: {
		title: string;
		description?: string;
		action?: {
			label: string;
			onClick: () => void;
		};
	};
	bulkActions?: DataTableBulkAction<TData>[];
	// biome-ignore lint/suspicious/noExplicitAny: Table generic is contravariant; any is required for assignability
	isFiltered?: (table: Table<any>) => boolean;
	onRowClick?: (row: TData) => void;
	renderSubComponent?: (props: { row: Row<TData> }) => React.ReactNode;
	getRowCanExpand?: (row: Row<TData>) => boolean;
}

interface DataTableContextValue<TData> {
	table: Table<TData>;
	config?: DataTableConfig<TData>;
	entityName?: string;
}

const DataTableContext = createContext<
	DataTableContextValue<unknown> | undefined
>(undefined);

export function useDataTableContext<TData>() {
	const context = useContext(DataTableContext);
	if (!context) {
		throw new Error(
			"useDataTableContext must be used within a DataTableProvider",
		);
	}
	return context as DataTableContextValue<TData>;
}

export { DataTableContext };
