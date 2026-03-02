# New Feature Guide (A-Z)

Full playbook for building a new top-level feature with an index page (list view) in this frontend.

Reference implementation:

- `src/server/api/restaurants/schema.ts`
- `src/server/api/restaurants/functions.ts`
- `src/server/api/restaurants/index.ts`
- `src/routes/_authenticated/restaurants/index.tsx`
- `src/features/restaurants/entry/`

---

## File map

For a new feature `stores`, create the following files:

```
src/server/api/stores/
  schema.ts          — zod schemas, types, search defaults
  functions.ts       — createServerFn wrappers (GET/POST/PATCH/DELETE)
  index.ts           — queryOptions, query keys, collection, action helpers

src/routes/_authenticated/stores/
  route.tsx          — layout shell (Outlet only)
  index.tsx          — index page: loader, actions, breadcrumbs, render

src/features/stores/entry/
  header.tsx                          — page heading + primary CTA
  table.tsx                           — DataTableProvider + desktop/mobile views
  card.tsx                            — mobile card component
  restaurants-actions-context.tsx     — typed context for actions + permissions
  data/
    control.ts                        — static DataTableConfig (search/filters/sorts/skeleton/empty)
    columns.tsx                       — ColumnDef array factory
    action-menu.tsx                   — per-row dropdown menu + ActionHandlers type
  hooks/
    use-stores-table-url-state.ts     — URL <-> table state bridge
    use-stores-table-config.ts        — dynamic DataTableConfig (bulk actions, row click, empty CTA)
```

---

## Step 1 — Schema (`schema.ts`)

Define three things:

1. **Search defaults** — shared by route, table, and query
2. **Entity schema** — zod shape of the backend record
3. **Form schema** — zod shape for create/edit (with `.transform` if needed)
4. **Search schema** — zod shape for URL search params (use `.catch` for safe defaults)

```ts
export const storeSearchDefaults = {
  page: 1,
  per_page: 10,
  status: "active",
  sort_by: "created_at",
  sort_order: "desc",
} as const;

export const storeSchema = z.object({
  id: z.number(),
  public_id: z.string(),
  name: z.string(),
  deleted_at: z.string().nullable(),
  created_at: z.string(),
  updated_at: z.string(),
});
export type Store = z.infer<typeof storeSchema>;

export const storeFormSchema = z.object({
  name: z.string().min(1, "Name is required"),
});
export type StoreFormValues = z.input<typeof storeFormSchema>;
export type StoreFormOutput = z.output<typeof storeFormSchema>;

export const storeSearchSchema = z.object({
  page: z.coerce.number().default(storeSearchDefaults.page).catch(storeSearchDefaults.page),
  per_page: z.coerce.number().default(storeSearchDefaults.per_page).catch(storeSearchDefaults.per_page),
  q: z.string().optional(),
  status: z
    .enum(["active", "archived", "all"])
    .default(storeSearchDefaults.status)
    .catch(storeSearchDefaults.status),
  sort_by: z.string().default(storeSearchDefaults.sort_by).catch(storeSearchDefaults.sort_by),
  sort_order: z
    .enum(["asc", "desc"])
    .default(storeSearchDefaults.sort_order)
    .catch(storeSearchDefaults.sort_order),
});
export type StoreSearch = z.infer<typeof storeSearchSchema>;
```

---

## Step 2 — Server functions (`functions.ts`)

One `createServerFn` per operation. Always:

- Use `.inputValidator(...)` to type the input
- Use `getAuthJsonHeaders()` and `getApiBaseUrl()` — never hardcode headers or URLs
- Normalize pagination meta from backend shape to frontend shape in a private helper

```ts
type StoresIndexRawResponse = {
  data: Store[];
  meta?: { current_page?: number; total_pages?: number; total_count?: number; per_page?: number };
};

function normalizePaginationMeta(meta: StoresIndexRawResponse["meta"]): PaginationMeta {
  return {
    page: meta?.current_page ?? 1,
    totalPages: meta?.total_pages ?? 1,
    total: meta?.total_count ?? 0,
    limit: meta?.per_page ?? 10,
  };
}

export const getStoresFn = createServerFn({ method: "GET" })
  .inputValidator((d: StoreSearch) => d)
  .handler(async ({ data }): Promise<{ data: Store[]; meta: PaginationMeta }> => {
    const searchParams = new URLSearchParams();
    for (const [key, value] of Object.entries(data)) {
      if (value !== undefined) searchParams.append(key, String(value));
    }
    const response = await ky.get(`${getApiBaseUrl()}/api/v1/stores?${searchParams}`, {
      headers: getAuthJsonHeaders(),
    });
    const raw = await response.json<StoresIndexRawResponse>();
    return { data: raw.data, meta: normalizePaginationMeta(raw.meta) };
  });

export const createStoreFn = createServerFn({ method: "POST" })
  .inputValidator((data: StoreFormOutput) => data)
  .handler(async ({ data }): Promise<{ data: Store }> =>
    ky.post(`${getApiBaseUrl()}/api/v1/stores`, {
      headers: getAuthJsonHeaders(),
      json: { store: data },
    }).json()
  );

export const updateStoreFn = createServerFn({ method: "POST" })
  .inputValidator((data: { id: string; values: StoreFormOutput }) => data)
  .handler(async ({ data }): Promise<{ data: Store }> =>
    ky.patch(`${getApiBaseUrl()}/api/v1/stores/${data.id}`, {
      headers: getAuthJsonHeaders(),
      json: { store: data.values },
    }).json()
  );

export const archiveStoreFn = createServerFn({ method: "POST" })
  .inputValidator((id: string) => id)
  .handler(async ({ data: id }): Promise<{ success: boolean }> =>
    ky.delete(`${getApiBaseUrl()}/api/v1/stores/${id}`, {
      headers: getAuthJsonHeaders(),
    }).json()
  );

// Add restoreStoreFn, forceDeleteStoreFn, bulkArchiveStoresFn, etc. following the same pattern.
```

> All mutations use `method: "POST"` in `createServerFn` regardless of the HTTP verb used in the handler. The actual HTTP method (PATCH, DELETE) is set inside the `ky` call.

---

## Step 3 — Query options, collection, action helpers (`index.ts`)

This file is the public API for the feature's data layer. It exports:

1. **Query key factory** — stable, structured keys for cache invalidation
2. **`queryOptions` factories** — used in both route loaders and components
3. **Collection** — TanStack DB reactive store (for live UI updates)
4. **Action helpers** — thin wrappers that mutate the collection and call server fns

### Query keys

```ts
export const storesKeys = {
  all: ["stores"] as const,
  lists: () => ["stores", "list"] as const,
  list: (search: StoreSearch) => ["stores", "list", search] as const,
  details: () => ["stores", "detail"] as const,
  detail: (id: string) => ["stores", "detail", id] as const,
};
```

### Query options

```ts
export const storesQueryOptions = (search: StoreSearch) =>
  queryOptions({
    queryKey: storesKeys.list(search),
    queryFn: () => getStoresFn({ data: search }),
  });
```

### Collection

The collection is a reactive TanStack DB store. It handles optimistic updates and syncs with the server via `onInsert`, `onUpdate`, and `onDelete` hooks.

```ts
const { queryClient } = getContext();

export const storesCollection = createCollection(
  queryCollectionOptions<Store>({
    id: "stores",
    queryKey: storesKeys.lists(),
    queryClient,
    getKey: (item) => item.public_id,
    queryFn: async () => {
      const result = await getStoresFn({
        data: { page: 1, per_page: 1000, status: "all", sort_by: "created_at", sort_order: "desc" },
      });
      return result.data;
    },
    onInsert: async ({ transaction }) => {
      const item = transaction.mutations[0]?.modified as StoreFormOutput;
      const result = await createStoreFn({ data: item });
      storesCollection.utils.writeBatch(() => {
        storesCollection.utils.writeInsert(result.data);
      });
      return { refetch: false };
    },
    onUpdate: async ({ transaction }) => {
      await Promise.all(
        transaction.mutations.map((mutation) => {
          const id = mutation.key as string;
          const changes = mutation.changes as Partial<StoreFormOutput>;
          return updateStoreFn({ data: { id, values: changes as StoreFormOutput } });
        }),
      );
    },
    onDelete: async ({ transaction }) => {
      await Promise.all(
        transaction.mutations.map((mutation) => {
          const id = mutation.key as string;
          const item = mutation.original as Store;
          if (item?.deleted_at == null) return archiveStoreFn({ data: id });
          return forceDeleteStoreFn({ data: id });
        }),
      );
    },
  }),
);
```

### Action helpers

These are the functions called from the route component. They write to the collection (optimistic) and let `onInsert`/`onUpdate`/`onDelete` sync to the server.

```ts
export function createStore(values: StoreFormOutput) {
  return storesCollection.insert({
    id: -1,
    public_id: `temp-${crypto.randomUUID()}`,
    name: values.name,
    deleted_at: null,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  } as Store);
}

export function updateStore(params: { id: string; values: StoreFormOutput }) {
  return storesCollection.update(params.id, (draft) => {
    Object.assign(draft, params.values);
  });
}

export function archiveStore(id: string) {
  return storesCollection.update(id, (draft) => {
    draft.deleted_at = new Date().toISOString();
  });
}

// restore has no onUpdate handler — call server directly then write to synced store
export async function restoreStore(id: string) {
  await restoreStoreFn({ data: id });
  storesCollection.utils.writeBatch(() => {
    storesCollection.utils.writeUpdate({ public_id: id, deleted_at: null });
  });
}

export function forceDeleteStore(id: string) {
  return storesCollection.delete(id);
}
```

> `restore` is the exception: it bypasses the collection's `onUpdate` and calls the server directly, then manually patches the store with `writeBatch` + `writeUpdate`.

Always re-export types at the bottom for clean imports:

```ts
export type { Store, StoreFormOutput, StoreSearch, PaginationMeta };
```

---

## Step 4 — Route shell (`route.tsx`)

The parent route is a passthrough. It just renders `<Outlet />`.

```tsx
export const Route = createFileRoute("/_authenticated/stores")({
  component: () => <Outlet />,
});
```

---

## Step 5 — Index route (`index.tsx`)

This is the most complex file. It owns:

1. Route definition (search validation + loader prefetch)
2. Live data subscription via `useLiveSuspenseQuery`
3. Client-side filter/pagination via `useClientPaginatedFilter`
4. All modal action handlers (create, edit, archive, restore, force-delete, bulk variants)
5. Breadcrumbs
6. Context provider wrapping the feature tree

### Route definition

```ts
import { zodValidator } from "@tanstack/zod-adapter";

export const Route = createFileRoute("/_authenticated/stores/")({
  validateSearch: zodValidator(storeSearchSchema),
  search: {
    middlewares: [stripSearchParams(storeSearchDefaults)],
  },
  loaderDeps: ({ search }) => ({ search }),
  loader: ({ context, deps }) =>
    context.queryClient.ensureQueryData(storesQueryOptions(deps.search)),
  component: StoresPageComponent,
});
```

### Live data + client filter

```ts
const { data: allStores } = useLiveSuspenseQuery(
  (q) => q.from({ s: storesCollection }),
  [],
);

const filterStores = useCallback((items: Store[], s: StoreSearch) => {
  let result = items;
  if (s.status === "active") result = result.filter((r) => r.deleted_at === null);
  else if (s.status === "archived") result = result.filter((r) => r.deleted_at !== null);
  if (s.q) {
    const q = s.q.toLowerCase();
    result = result.filter((r) => r.name.toLowerCase().includes(q));
  }
  return result;
}, []);

const { paginatedData, pageCount } = useClientPaginatedFilter(allStores as Store[], search, filterStores);
```

### Lazy form modal

```ts
const LazyStoreForm = lazy(() =>
  import("@/features/stores/entry/form/store-form").then((m) => ({ default: m.StoreForm })),
);
const StoreFormModal = createLazyFormModal(LazyStoreForm);
```

### Modal actions

All actions are defined inside `useMemo` with `[open, close]` as dependencies. Each action calls `open(...)` with a typed `Content` and `payload`.

```ts
const storeActions = useMemo(() => ({
  openCreateModal: () => {
    open({
      title: "Create Store",
      description: "Add a new store.",
      Content: StoreFormModal,
      payload: {
        onSubmit: async (values: StoreFormOutput) => {
          await createStore(values).isPersisted.promise;
          toast.success("Store created successfully");
          close();
        },
      },
    });
  },
  openEditModal: (store: Store) => {
    open({
      title: "Edit Store",
      description: "Update store details.",
      Content: StoreFormModal,
      payload: {
        initialData: store,
        onSubmit: async (values: StoreFormOutput) => {
          await updateStore({ id: store.public_id, values }).isPersisted.promise;
          toast.success("Store updated successfully");
          close();
        },
      },
    });
  },
  openArchiveConfirm: (store: Store) => {
    open({
      title: "Archive Store?",
      description: `Are you sure you want to archive "${store.name}"?`,
      size: "sm",
      Content: ConfirmModal,
      payload: {
        variant: "destructive",
        confirmLabel: "Archive",
        onConfirm: async () => {
          await archiveStore(store.public_id).isPersisted.promise;
          toast.success("Store archived successfully");
        },
      },
    });
  },
  // openRestoreConfirm, openForceDeleteConfirm, bulk variants follow the same shape
}), [open, close]);
```

> For `restore`, await the plain async function — no `.isPersisted.promise` since it calls the server directly.

### Bulk action shape

```ts
openBulkArchiveConfirm: (ids: string[], onSuccess?: () => void) => {
  open({
    title: "Archive Selected?",
    description: `Are you sure you want to archive ${ids.length} selected store${ids.length > 1 ? "s" : ""}?`,
    size: "sm",
    Content: ConfirmModal,
    payload: {
      variant: "destructive",
      confirmLabel: "Archive Selected",
      onConfirm: async () => {
        await bulkArchiveStores(ids);
        toast.success("Selected stores archived successfully");
        onSuccess?.();
        close();
      },
    },
  });
},
```

### Breadcrumbs

```ts
const breadcrumbs = useMemo(() => [
  { label: "Dashboard", link: "/dashboard" },
  { label: "Stores", link: null },
], []);
useBreadcrumbs(breadcrumbs);
```

### Render

> `<Main>` is used here because this is a **top-level index page** that renders directly inside the authenticated shell — there is no parent layout route providing a container. Sub-resource pages nested under a `$publicId/route.tsx` layout must **not** use `<Main>` — the layout's `<main className="md:col-span-4">` slot already serves this role.

```tsx
return (
  <Main className="flex flex-col gap-6">
    <StoresActionsProvider value={{ ...storeActions, permissions: { isSystemStaff } }}>
      <StoresHeader />
      <StoresTable data={paginatedData} search={search} pageCount={pageCount} />
    </StoresActionsProvider>
  </Main>
);
```

---

## Step 6 — Actions context (`stores-actions-context.tsx`)

Use `createFeatureContext` to produce the provider and hook without boilerplate:

```ts
import { createFeatureContext } from "@/lib/create-feature-context";

export type StoresActionsContextValue = {
  openCreateModal: () => void;
  openEditModal: (store: Store) => void;
  openArchiveConfirm: (store: Store) => void;
  openRestoreConfirm: (store: Store) => void;
  openForceDeleteConfirm: (store: Store) => void;
  openBulkArchiveConfirm: (ids: string[], onSuccess?: () => void) => void;
  openBulkRestoreConfirm: (ids: string[], onSuccess?: () => void) => void;
  openBulkForceDeleteConfirm: (ids: string[], onSuccess?: () => void) => void;
  permissions: { isSystemStaff: boolean };
};

export const [useStoresActions, StoresActionsProvider] =
  createFeatureContext<StoresActionsContextValue>("StoresActions");
```

`useStoresActions()` throws with a clear message if used outside `StoresActionsProvider`.

---

## Step 7 — Static table config (`data/control.ts`)

Pure data — no hooks, no functions. Defines the static shape of the table UI.

```ts
export const storesTableConfig: DataTableConfig = {
  search: { columnId: "name", placeholder: "Search stores...", debounceMs: 400 },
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
  skeleton: { rows: 10, columns: 4, cards: 4, filterCount: 1 },
  empty: {
    title: "No stores found",
    description: "Create your first store to get started.",
  },
};
```

---

## Step 8 — URL state hook (`hooks/use-stores-table-url-state.ts`)

Maps URL search params to TanStack Table state and back. Uses `useTableUrlState` from shared hooks.

```ts
const routeApi = getRouteApi("/_authenticated/stores/");

const COLUMN_FILTERS: ColumnFilterConfig[] = [
  { columnId: "status", searchKey: "status", type: "array", default: "active" },
  { columnId: "name", searchKey: "q", type: "string" },
];

export function useStoresTableUrlState(search: StoreSearch) {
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

---

## Step 9 — Dynamic table config hook (`hooks/use-stores-table-config.ts`)

Combines the static config with runtime actions (bulk actions, row click, empty state CTA).

```ts
export function useStoresTableConfig({
  openCreateModal,
  openBulkArchiveConfirm,
  canCreateStore,
  isFiltered,
}: UseStoresTableConfigParams) {
  const navigate = routeApi.useNavigate();

  return useMemo<DataTableConfig<Store>>(() => ({
    ...storesTableConfig,
    isFiltered,
    onRowClick: (store) => {
      void navigate({ to: "/stores/$publicId", params: { publicId: store.public_id } });
    },
    empty: {
      ...storesTableConfig.empty,
      action: canCreateStore ? { label: "Create Store", onClick: openCreateModal } : undefined,
    },
    bulkActions: [
      {
        id: "archive",
        label: "Archive Selected",
        variant: "destructive",
        when: ({ selectedRows }) => selectedRows.some((row) => row.original.deleted_at === null),
        onClick: ({ table, selectedRows }) => {
          const ids = selectedRows
            .map((row) => row.original)
            .filter((s) => s.deleted_at === null)
            .map((s) => s.public_id);
          if (ids.length > 0) openBulkArchiveConfirm(ids, () => table.resetRowSelection());
        },
      },
      // restore, force-delete bulk actions follow the same shape
    ],
  }), [/* all params */]);
}
```

---

## Step 10 — Table component (`table.tsx`)

Wires everything together. Thin component — no business logic.

```tsx
import { useEnsurePageInRange } from "@/hooks/use-table-url-state";
import { DataTableLayout, DataTableProvider } from "@/components/data-table";

export function StoresTable({ data, search, pageCount }: {
  data: Store[];
  search: StoreSearch;
  pageCount: number;
}) {
  const { openCreateModal, openEditModal, openArchiveConfirm, openRestoreConfirm,
          openForceDeleteConfirm, openBulkArchiveConfirm, openBulkRestoreConfirm,
          openBulkForceDeleteConfirm, permissions: { isSystemStaff } } = useStoresActions();

  const actions = useMemo<StoreActionHandlers>(() => ({
    onEdit: openEditModal,
    onArchive: openArchiveConfirm,
    onRestore: openRestoreConfirm,
    onForceDelete: openForceDeleteConfirm,
  }), [openEditModal, openArchiveConfirm, openRestoreConfirm, openForceDeleteConfirm]);

  const columns = useMemo(() => getStoreColumns(isSystemStaff, actions), [isSystemStaff, actions]);
  const tableUrlState = useStoresTableUrlState(search);
  useEnsurePageInRange(tableUrlState.ensurePageInRange, pageCount);

  const config = useStoresTableConfig({
    openCreateModal,
    openBulkArchiveConfirm,
    openBulkRestoreConfirm,
    openBulkForceDeleteConfirm,
    canCreateStore: isSystemStaff,
    isFiltered: tableUrlState.isFiltered,
  });

  const getRowId = useCallback((row: Store) => row.public_id, []);

  return (
    <DataTableProvider
      data={data}
      columns={columns}
      getRowId={getRowId}
      config={config}
      entityName="Store"
      enableRowSelection={isSystemStaff}
      controlled={{ ...tableUrlState, manualFiltering: true, manualSorting: true, manualPagination: true, pageCount }}
    >
      <DataTableLayout<Store>
        mobileList={<StoresMobileList actions={actions} />}
        showBulkActions={isSystemStaff}
      />
    </DataTableProvider>
  );
}
```

---

## Step 11 — Columns (`data/columns.tsx`)

Factory function — receives permissions and action handlers, returns `ColumnDef[]`.

```ts
export const getStoreColumns = (
  isSystemStaff: boolean,
  actions: StoreActionHandlers,
): ColumnDef<Store>[] => {
  const columns: ColumnDef<Store>[] = [
    {
      accessorKey: "name",
      header: ({ column }) => <DataTableColumnHeader column={column} title="Name" />,
      cell: ({ row }) => <div className="font-medium">{row.getValue("name")}</div>,
    },
    // ... more columns
  ];

  if (isSystemStaff) {
    columns.push({
      id: "actions",
      cell: ({ row }) => <StoreActionMenu store={row.original} actions={actions} />,
    });
  }

  return columns;
};
```

---

## Step 12 — Header (`header.tsx`)

Reads from context. Renders page title and primary CTA.

```tsx
export function StoresHeader() {
  const { openCreateModal, permissions: { isSystemStaff } } = useStoresActions();

  return (
    <Heading title="Stores" description="Manage your stores." icon={Store}>
      {isSystemStaff && (
        <Button onClick={openCreateModal} className="w-full md:w-auto">
          <Plus className="mr-2 h-4 w-4" />
          New Store
        </Button>
      )}
    </Heading>
  );
}
```

---

## Final checklist

- [ ] Route component renders with `<Main className="flex flex-col gap-6">` only for top-level pages (no parent layout route); sub-resource pages under `$publicId/route.tsx` must render without `<Main>`
- [ ] `schema.ts` exports search defaults, entity type, form types, search type
- [ ] `functions.ts` normalizes pagination meta; all fns use `getAuthJsonHeaders()` + `getApiBaseUrl()`
- [ ] `index.ts` exports query keys, `queryOptions`, collection, and action helpers
- [ ] Route uses `validateSearch`, `loaderDeps`, and `ensureQueryData` in loader
- [ ] Route component uses `useLiveSuspenseQuery` + `useClientPaginatedFilter`
- [ ] All modal actions are in `useMemo([open, close])`
- [ ] Breadcrumbs use `useMemo` and `useBreadcrumbs`
- [ ] Context file uses `createFeatureContext` — no manual `createContext / Provider / useX`
- [ ] Context provider wraps the feature tree; no prop drilling
- [ ] Table component uses `DataTableLayout` and `useEnsurePageInRange` — no manual layout JSX or `useEffect`
- [ ] `use-*-table-url-state` maps URL ↔ table state
- [ ] `use-*-table-config` wires bulk actions, row click, and empty CTA
- [ ] `data/control.ts` is pure static config — no imports from hooks or routes
