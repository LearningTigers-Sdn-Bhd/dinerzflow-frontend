# DataTable

Entry point: `src/components/data-table/index.ts`

A composable, controlled data table system built on TanStack Table. Handles search, filtering, sorting, pagination, bulk actions, and responsive desktop/mobile views.

---

## Components

| Component | Responsibility |
|-----------|---------------|
| `DataTableProvider` | Wraps TanStack Table setup; owns shared table state in context; prepends row-select checkbox column |
| `DataTableLayout` | Standard toolbar → desktop table → mobile list → pagination → bulk actions layout |
| `DataTableToolbar` | Search input, filter dropdowns, sort trigger (mobile), view options, reset logic |
| `DataTableHeader` | Renders `<tr>` header row with column headers |
| `DataTableBody` | Renders `<tr>` data rows |
| `DataTableEmpty` | Empty state UI (title, description, optional CTA) |
| `DataTablePagination` | Page controls and page-size selector |
| `DataTableBulkActions` | Floating bulk action bar for selected rows |
| `DataTableView` | Responsive branch wrapper — renders children only for `mode="desktop"` or `mode="mobile"` |
| `DataTableColumnHeader` | Sortable column header cell |

---

## `DataTableProvider` API

Use `controlled` for URL-driven (externally managed) table state:

```tsx
<DataTableProvider
  data={data}
  columns={columns}
  getRowId={getRowId}
  config={config}
  entityName="Restaurant"
  enableRowSelection={isSystemStaff}
  controlled={{
    sorting,
    onSortingChange,
    columnFilters,
    onColumnFiltersChange,
    pagination,
    onPaginationChange,
    manualFiltering: true,
    manualSorting: true,
    manualPagination: true,
    pageCount,
  }}
>
  {/* children */}
</DataTableProvider>
```

| Prop | Type | Description |
|------|------|-------------|
| `data` | `T[]` | Row data |
| `columns` | `ColumnDef<T>[]` | Column definitions |
| `getRowId` | `(row: T) => string` | Stable row identifier (use `public_id`) |
| `config` | `DataTableConfig<T>` | Search, filters, sorts, empty, skeleton, bulk actions |
| `entityName` | `string` | Used in empty state and bulk action labels |
| `enableRowSelection` | `boolean` | Shows checkbox column when true |
| `controlled` | object | External state handlers + manual flags |

---

## `DataTableConfig`

The config object drives all UI behavior. Split into two parts:

### Static config (`data/control.ts`)

Pure data — no hooks, no imports from routes or feature code:

```ts
export const restaurantsTableConfig: DataTableConfig = {
  search: {
    columnId: "name",
    placeholder: "Search restaurants by name...",
    debounceMs: 400,
  },
  filters: [
    {
      columnId: "status",
      title: "Visibility",
      variant: "single",
      options: [
        { label: "Visible", value: "active", icon: Eye },
        { label: "Archived", value: "archived", icon: Archive },
        { label: "All", value: "all", icon: LayoutGrid },
      ],
    },
  ],
  sorts: [
    { columnId: "created_at", label: "Date Created" },
    { columnId: "name", label: "Name" },
  ],
  skeleton: {
    rows: 10,
    columns: 5,
    cards: 4,
    filterCount: 1,
  },
  empty: {
    title: "No restaurants found",
    description: "You haven't added any business locations yet.",
  },
};
```

### Dynamic config (`hooks/use-*-table-config.ts`)

Merges the static config with runtime actions. Returns `DataTableConfig<T>` from `useMemo`:

```ts
return useMemo<DataTableConfig<Restaurant>>(() => ({
  ...restaurantsTableConfig,
  isFiltered,
  onRowClick: (restaurant) => {
    void navigate({ to: "/restaurants/$publicId", params: { publicId: restaurant.public_id } });
  },
  empty: {
    ...restaurantsTableConfig.empty,
    action: canCreateRestaurant
      ? { label: "Create Restaurant", onClick: openCreateModal }
      : undefined,
  },
  bulkActions: [
    {
      id: "archive",
      label: "Archive Selected",
      variant: "destructive",
      when: ({ selectedRows }) => selectedRows.some((row) => row.original.deleted_at === null),
      onClick: ({ table, selectedRows }) => {
        const ids = selectedRows
          .filter((row) => row.original.deleted_at === null)
          .map((row) => row.original.public_id);
        if (ids.length > 0) openBulkArchiveConfirm(ids, () => table.resetRowSelection());
      },
    },
    // restore, force-delete bulk actions follow the same shape
  ],
}), [/* all params */]);
```

### Config field reference

| Field | Type | Description |
|-------|------|-------------|
| `search` | object | `columnId`, `placeholder`, `debounceMs` |
| `filters` | array | Filter dropdown definitions (`columnId`, `title`, `variant`, `options`) |
| `sorts` | array | Sortable fields (`columnId`, `label`) |
| `skeleton` | object | `rows`, `columns`, `cards`, `filterCount` |
| `empty` | object | `title`, `description`, optional `action: { label, onClick }` |
| `bulkActions` | array | Bulk action definitions (see below) |
| `isFiltered` | function | `(table) => boolean` — controls reset button visibility |
| `onRowClick` | function | `(row: T) => void` — row click handler |

### Bulk action definition

```ts
{
  id: string;
  label: string;
  variant: "destructive" | "outline" | "default";
  when: ({ selectedRows }) => boolean;   // show/hide based on selection
  onClick: ({ table, selectedRows }) => void;
}
```

---

## URL state hook (`use-*-table-url-state.ts`)

Maps URL search params to TanStack Table state and back. Use `useTableUrlState` from shared hooks.

**Note:** `useTableUrlState` automatically strips default values during navigation (by passing `undefined`), which works in tandem with the router's `stripSearchParams` middleware to keep the URL clean.

```ts
const routeApi = getRouteApi("/_authenticated/restaurants/");

const COLUMN_FILTERS: ColumnFilterConfig[] = [
  { columnId: "status", searchKey: "status", type: "array", default: "active" },
  { columnId: "active_status", searchKey: "active_status", type: "array", default: "all" },
  { columnId: "name", searchKey: "q", type: "string" },
];

export function useRestaurantsTableUrlState(search: RestaurantSearch) {
  const navigate = routeApi.useNavigate();
  return useTableUrlState({
    search,
    navigate: navigate as NavigateFn,
    pagination: { defaultPage: 1, defaultPageSize: 10 },
    sorting: { defaultSortBy: "created_at", defaultSortOrder: "desc" },
    columnFilters: COLUMN_FILTERS,
  });
}
```

The returned object spreads directly into `controlled`:

```ts
const tableUrlState = useRestaurantsTableUrlState(search);

<DataTableProvider
  controlled={{
    ...tableUrlState,
    manualFiltering: true,
    manualSorting: true,
    manualPagination: true,
    pageCount,
  }}
>
```

Also call `useEnsurePageInRange` to handle cases where the current page exceeds the total:

```ts
import { useEnsurePageInRange } from "@/hooks/use-table-url-state";

const tableUrlState = useRestaurantsTableUrlState(search);
useEnsurePageInRange(tableUrlState.ensurePageInRange, pageCount);
```

This replaces the manual `useEffect` pattern — the hook encapsulates it.

---

## Table component structure

Use `DataTableLayout` inside `DataTableProvider` — it handles the standard toolbar → desktop → mobile → pagination → bulk actions structure:

```tsx
<DataTableProvider
  data={data}
  columns={columns}
  getRowId={getRowId}
  config={config}
  entityName="Restaurant"
  enableRowSelection={isSystemStaff}
  controlled={{ ...tableUrlState, manualFiltering: true, manualSorting: true, manualPagination: true, pageCount }}
>
  <DataTableLayout<Restaurant>
    mobileList={<FeatureMobileList actions={actions} />}
    showBulkActions={isSystemStaff}
  />
</DataTableProvider>
```

| Prop | Type | Description |
|------|------|-------------|
| `mobileList` | `ReactNode` | Mobile card list — rendered inside `DataTableView mode="mobile"` |
| `showBulkActions` | `boolean` | Renders `DataTableBulkActions` when true |
| `children` | `ReactNode` | Optional extra content inserted after pagination, before bulk actions |

---

## Mobile list pattern

The mobile list reads from `useDataTableContext` and `useDataTableMobileSelection`:

```tsx
function RestaurantsMobileList({ actions }: { actions: RestaurantActionHandlers }) {
  const { table, config } = useDataTableContext<Restaurant>();
  const rows = table.getRowModel().rows;
  const hasSelectedRows = table.getFilteredSelectedRowModel().rows.length > 0;
  const { getCardSelectionHandlers } = useDataTableMobileSelection<Restaurant>();
  const enableRowSelection = table.options.enableRowSelection;

  if (rows.length === 0) {
    return <DataTableEmpty className="bg-card" />;
  }

  return (
    <div className="space-y-3">
      {rows.map((row) => (
        <RestaurantCard
          key={row.id}
          restaurant={row.original}
          actions={actions}
          className={cn(
            "cursor-pointer select-none border transition-colors",
            row.getIsSelected() && "border-primary ring-1 ring-primary/40",
          )}
          {...(enableRowSelection
            ? getCardSelectionHandlers(row, hasSelectedRows)
            : { onClick: () => config?.onRowClick?.(row.original) })}
        />
      ))}
    </div>
  );
}
```

---

## Responsibility split

| File | Responsibility |
|------|---------------|
| `data/control.ts` | Static config — pure data, no hooks |
| `hooks/use-*-table-config.ts` | Dynamic config — bulk actions, row click, empty CTA |
| `hooks/use-*-table-url-state.ts` | URL ↔ table state bridge |
| `table.tsx` | Wires everything; thin, no business logic |
| `components/data-table/layout.tsx` | Shared layout structure for all table pages |
| `hooks/use-table-url-state.ts` | `useEnsurePageInRange` — shared page range guard |
