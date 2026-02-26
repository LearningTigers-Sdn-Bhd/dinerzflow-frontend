# How to Create an Index Page (A-Z)

This is the full playbook for building a new index page in this frontend.

Reference implementation:

- `src/routes/_authenticated/restaurants/index.tsx`
- `src/features/restaurants/entry/table.tsx`

## 0. Goal and output

An index page should provide:

- URL-driven search/filter/sort/pagination
- loader-prefetched data (fast first render)
- consistent header + breadcrumbs + skeleton
- feature-scoped UI and hooks

## 1. Create required files

For example feature `stores`:

- Route: `src/routes/_authenticated/stores/index.tsx`
- API schema: `src/server/api/stores/schema.ts`
- API functions: `src/server/api/stores/functions.ts`
- Query options: `src/server/api/stores/queries.ts`
- Feature UI:
  - `src/features/stores/entry/header.tsx`
  - `src/features/stores/entry/table.tsx`
  - `src/features/stores/entry/hooks/use-stores-table-url-state.ts`
  - `src/features/stores/entry/hooks/use-stores-table-config.ts`

## 2. Define URL/search contract

In `schema.ts`:

- define search defaults (page, per_page, filters, sort)
- export inferred type for route + query usage

Keep defaults here so route, table, and query all agree.

## 3. Define server query function

In `functions.ts`:

- create `getStoresFn`
- accept the search type from schema
- normalize response shape (if backend differs)

## 4. Define query options

In `queries.ts`:

```ts
export const storesQueryOptions = (search: StoreSearch) =>
  queryOptions({
    queryKey: ["stores", search],
    queryFn: () => getStoresFn({ data: search }),
  })
```

Use this in both route loader and component.

## 5. Build the route

In `index.tsx` route file:

- `validateSearch: storeSearchSchema`
- `loaderDeps: ({ search }) => ({ search })`
- `loader` with `ensureQueryData(storesQueryOptions(deps.search))`

This guarantees prefetch before render.

## 6. Build the page component

Inside route component:

- `const search = Route.useSearch()`
- `const { data } = useSuspenseQuery(storesQueryOptions(search))`
- `useBreadcrumbs([...])`

Render pattern:

```tsx
<Main className="flex flex-col gap-6">
  <StoresHeader />
  <Suspense fallback={<DataTableSkeleton {...storesTableConfig.skeleton} />}>
    <StoresTable
      data={data.data}
      search={search}
      pageCount={data.meta.totalPages}
    />
  </Suspense>
</Main>
```

## 7. Build table state bridge

In `use-stores-table-url-state.ts`:

- map search -> table state (`pagination`, `sorting`, `columnFilters`)
- map table handlers -> `navigate({ search: ... })`

This keeps URL as the source of truth.

## 8. Build table config hook

In `use-stores-table-config.ts`:

- build `DataTableConfig<Store>`
- define search/filter/sort options
- define empty state action
- define bulk actions (if needed)

## 9. Build table component

In `table.tsx`:

- create columns
- wire config hook + URL state hook
- render with `DataTableProvider` and `controlled`
- include:
  - `DataTableToolbar`
  - `DataTableView` desktop/mobile
  - `DataTablePagination`
  - `DataTableBulkActions`

## 10. Add header

Use shared heading component and actions:

- `src/components/ui/heading.tsx`
- keep primary CTA in header (full-width on mobile if applicable)

## 11. Validate behavior

Check:

- URL updates on filter/sort/page
- refresh keeps current state
- pagination count matches response meta
- empty state renders correctly
- mobile and desktop both usable

## 12. Final quality checklist

- route validates search schema
- loader and component use the same query options
- server function normalizes response shape
- table state is URL-driven
- breadcrumbs register/unregister
- skeleton fallback is set
- no feature logic leaked into generic components
