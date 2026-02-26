# Data Table

Entry point:

- `src/components/data-table/index.ts`

## Core components

- `DataTableProvider`
  - wraps TanStack table setup
  - owns shared table state in context
  - prepends row-select checkbox column by default
- `DataTableToolbar`
  - search input
  - filters
  - sort trigger (mobile)
  - view options
  - reset/clear logic
- `DataTablePagination`
  - page controls
  - page-size selector
- `DataTableBulkActions`
  - floating bulk action bar for selected rows
- `DataTableView`
  - responsive desktop/mobile branch wrapper

## Provider API (current)

Use `controlled` for externally managed table state:

```tsx
<DataTableProvider
  data={data}
  columns={columns}
  getRowId={getRowId}
  config={config}
  entityName="Restaurant"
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
  ...
</DataTableProvider>
```

## `DataTableConfig` responsibilities

- `search`: which column/global key to bind search input
- `filters`: filter dropdown definitions
- `sorts`: sortable fields for sort menu
- `empty`: empty state content/action
- `skeleton`: loading placeholder layout
- `bulkActions`: declarative bulk action definitions
- `isFiltered`: optional override to decide reset visibility

## Feature integration pattern

In feature code, split responsibilities:

- `use-*-table-config`: config + bulk actions
- `use-*-table-url-state`: URL <-> table state
- `use-*-mobile-selection`: mobile interaction behavior

This keeps page component thin and maintainable.
