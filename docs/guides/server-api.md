# Server API Guide

How to build the data layer for a feature: schema, server functions, query options, and collection.

Reference implementation: `src/server/api/restaurants/`

---

## File structure

Every feature gets its own folder under `src/server/api/<feature>/`:

```
src/server/api/<feature>/
  schema.ts      — zod schemas, inferred types, search defaults
  functions.ts   — createServerFn wrappers (transport layer)
  index.ts       — queryOptions, query keys, collection, action helpers (public API)
```

---

## `schema.ts`

Owns all zod definitions and their inferred types. Nothing else imports from here except `functions.ts` and `index.ts`.

### Patterns

**Search defaults** — export as a `const` object so route, table, and query all share the same values:

```ts
export const restaurantSearchDefaults = {
  page: 1,
  per_page: 10,
  status: "active",
  sort_by: "created_at",
  sort_order: "desc",
} as const;
```

**Entity schema** — mirrors the backend response shape:

```ts
export const restaurantSchema = z.object({
  id: z.number(),
  public_id: z.string(),
  name: z.string(),
  deleted_at: z.string().nullable(),
  created_at: z.string(),
  updated_at: z.string(),
});
export type Restaurant = z.infer<typeof restaurantSchema>;
```

**Form schema** — use `.transform` when the form value needs normalization before sending to the server. Export both input and output types:

```ts
export const restaurantFormSchema = z
  .object({
    name: z.string().min(1, "Name is required"),
    slug: z.string().min(1, "Slug is required"),
    webhook_url: z.string().url().optional().nullable().or(z.literal("")),
  })
  .transform((data) => ({
    ...data,
    slug: data.slug.trim().toLowerCase(),
    webhook_url: data.webhook_url === "" ? null : data.webhook_url,
  }));

export type RestaurantFormValues = z.input<typeof restaurantFormSchema>;
export type RestaurantFormOutput = z.output<typeof restaurantFormSchema>;
```

**Search schema** — use `.coerce.number()`, `.default(default)`, and `.catch(default)` on every field. This ensures that:
1. URL strings are correctly coerced to numbers.
2. The router has explicit defaults for the `stripSearchParams` middleware.
3. Malformed URL params never crash the page.

```ts
export const restaurantSearchSchema = z.object({
  page: z.coerce.number().default(restaurantSearchDefaults.page).catch(restaurantSearchDefaults.page),
  per_page: z.coerce.number().default(restaurantSearchDefaults.per_page).catch(restaurantSearchDefaults.per_page),
  q: z.string().optional(),
  status: z
    .enum(["active", "archived", "all"])
    .default(restaurantSearchDefaults.status)
    .catch(restaurantSearchDefaults.status),
  sort_by: z.string().default(restaurantSearchDefaults.sort_by).catch(restaurantSearchDefaults.sort_by),
  sort_order: z
    .enum(["asc", "desc"])
    .default(restaurantSearchDefaults.sort_order)
    .catch(restaurantSearchDefaults.sort_order),
});
export type RestaurantSearch = z.infer<typeof restaurantSearchSchema>;
```

---

## `functions.ts`

One `createServerFn` per operation. This is the only layer that talks to the backend.

### Rules

- Always call `.inputValidator(...)` — never skip it
- Always use `getAuthJsonHeaders()` for the `headers` field
- Always use `getApiBaseUrl()` for the base URL — never hardcode
- Normalize backend pagination shape to frontend shape here (not in components)
- All mutations use `method: "POST"` in `createServerFn`. The actual HTTP verb (PATCH, DELETE) is set inside the `ky` call.

### GET (list with pagination)

```ts
type RestaurantsIndexRawResponse = {
  data: Restaurant[];
  meta?: {
    current_page?: number;
    total_pages?: number;
    total_count?: number;
    per_page?: number;
  };
};

function normalizePaginationMeta(meta: RestaurantsIndexRawResponse["meta"]): PaginationMeta {
  return {
    page: meta?.current_page ?? meta?.page ?? 1,
    totalPages: meta?.total_pages ?? meta?.totalPages ?? 1,
    total: meta?.total_count ?? meta?.total ?? 0,
    limit: meta?.per_page ?? meta?.limit ?? 10,
  };
}

export const getRestaurantsFn = createServerFn({ method: "GET" })
  .inputValidator((d: RestaurantSearch) => d)
  .handler(async ({ data }): Promise<{ data: Restaurant[]; meta: PaginationMeta }> => {
    const searchParams = new URLSearchParams();
    for (const [key, value] of Object.entries(data)) {
      if (value !== undefined) searchParams.append(key, String(value));
    }
    const response = await ky.get(`${getApiBaseUrl()}/api/v1/restaurants?${searchParams}`, {
      headers: getAuthJsonHeaders(),
    });
    const raw = await response.json<RestaurantsIndexRawResponse>();
    return { data: raw.data, meta: normalizePaginationMeta(raw.meta) };
  });
```

### GET (single record)

```ts
export const getRestaurantFn = createServerFn({ method: "GET" })
  .inputValidator((id: string) => id)
  .handler(async ({ data: id }): Promise<{ data: Restaurant }> =>
    ky.get(`${getApiBaseUrl()}/api/v1/restaurants/${id}`, {
      headers: getAuthJsonHeaders(),
    }).json()
  );
```

### POST (create)

```ts
export const createRestaurantFn = createServerFn({ method: "POST" })
  .inputValidator((data: RestaurantFormOutput) => data)
  .handler(async ({ data }): Promise<{ data: Restaurant }> =>
    ky.post(`${getApiBaseUrl()}/api/v1/restaurants`, {
      headers: getAuthJsonHeaders(),
      json: { restaurant: data },
    }).json()
  );
```

### PATCH (update)

```ts
export const updateRestaurantFn = createServerFn({ method: "POST" })
  .inputValidator((data: { id: string; values: RestaurantFormOutput }) => data)
  .handler(async ({ data }): Promise<{ data: Restaurant }> =>
    ky.patch(`${getApiBaseUrl()}/api/v1/restaurants/${data.id}`, {
      headers: getAuthJsonHeaders(),
      json: { restaurant: data.values },
    }).json()
  );
```

### DELETE (archive / soft-delete)

```ts
export const archiveRestaurantFn = createServerFn({ method: "POST" })
  .inputValidator((id: string) => id)
  .handler(async ({ data: id }): Promise<{ success: boolean }> =>
    ky.delete(`${getApiBaseUrl()}/api/v1/restaurants/${id}`, {
      headers: getAuthJsonHeaders(),
    }).json()
  );
```

### Restore (PATCH to a sub-path)

```ts
export const restoreRestaurantFn = createServerFn({ method: "POST" })
  .inputValidator((id: string) => id)
  .handler(async ({ data: id }): Promise<{ success: boolean }> =>
    ky.patch(`${getApiBaseUrl()}/api/v1/restaurants/${id}/restore`, {
      headers: getAuthJsonHeaders(),
    }).json()
  );
```

### Bulk operations

```ts
export const bulkArchiveRestaurantsFn = createServerFn({ method: "POST" })
  .inputValidator((ids: string[]) => ids)
  .handler(async ({ data: ids }): Promise<{ success: boolean; message: string }> =>
    ky.post(`${getApiBaseUrl()}/api/v1/restaurants/bulk_archive`, {
      headers: getAuthJsonHeaders(),
      json: { ids },
    }).json()
  );
```

### Sub-resource functions (scoped by parent ID)

When a feature belongs to a parent (e.g. vouchers belong to a restaurant), pass both IDs in the input:

```ts
export const getVouchersFn = createServerFn({ method: "GET" })
  .inputValidator((d: { restaurantId: string; search: VoucherSearch }) => d)
  .handler(async ({ data: { restaurantId, search } }) => {
    // build searchParams from search, then:
    return ky.get(`${getApiBaseUrl()}/api/v1/restaurants/${restaurantId}/vouchers?${searchParams}`, {
      headers: getAuthJsonHeaders(),
    }).json();
  });

export const createVoucherFn = createServerFn({ method: "POST" })
  .inputValidator((data: { restaurantId: string; values: VoucherFormOutput }) => data)
  .handler(async ({ data: { restaurantId, values } }) =>
    ky.post(`${getApiBaseUrl()}/api/v1/restaurants/${restaurantId}/vouchers`, {
      headers: getAuthJsonHeaders(),
      json: { voucher: values },
    }).json()
  );
```

---

## `index.ts`

The public API for the feature's data layer. Components and routes import from here — never from `functions.ts` directly.

### Query key factory

Structured keys for precise cache invalidation:

```ts
export const restaurantsKeys = {
  all: ["restaurants"] as const,
  lists: () => ["restaurants", "list"] as const,
  list: (search: RestaurantSearch) => ["restaurants", "list", search] as const,
  details: () => ["restaurants", "detail"] as const,
  detail: (id: string) => ["restaurants", "detail", id] as const,
};
```

For sub-resources, scope keys by parent ID:

```ts
export const vouchersKeys = {
  all: ["vouchers"] as const,
  lists: (restaurantId: string) => ["vouchers", "list", restaurantId] as const,
  list: (restaurantId: string, search: VoucherSearch) =>
    ["vouchers", "list", restaurantId, search] as const,
};
```

### `queryOptions` factories

Used in both route loaders and components. The same options object must be used in both places — never create two separate `queryOptions` for the same data.

```ts
export const restaurantsQueryOptions = (search: RestaurantSearch) =>
  queryOptions({
    queryKey: restaurantsKeys.list(search),
    queryFn: () => getRestaurantsFn({ data: search }),
  });

export const restaurantQueryOptions = (id: string) =>
  queryOptions({
    queryKey: restaurantsKeys.detail(id),
    queryFn: () => getRestaurantFn({ data: id }),
  });
```

### Collection (TanStack DB)

The collection is the reactive live store. It handles optimistic updates and syncs with the server.

Key rules:
- `getKey` must return the stable public identifier (e.g. `public_id`)
- `queryFn` fetches all records (high `per_page`) for the live store — separate from the paginated `queryOptions`
- `onInsert` must call `writeInsert` with the server response and return `{ refetch: false }`
- `onUpdate` calls the update server function for each mutation
- `onDelete` checks `deleted_at` to decide between archive and force-delete
- `restore` bypasses `onUpdate` — call server directly then `writeBatch` + `writeUpdate`

For sub-resources, create a per-parent collection and cache it:

```ts
function createVouchersCollection(restaurantId: string) {
  return createCollection(queryCollectionOptions<Voucher>({
    id: `vouchers-${restaurantId}`,
    queryKey: vouchersKeys.lists(restaurantId),
    queryClient,
    getKey: (item) => item.public_id,
    // ...
  }));
}

const collectionsCache = new Map<string, ReturnType<typeof createVouchersCollection>>();

export function getVouchersCollection(restaurantId: string) {
  if (!collectionsCache.has(restaurantId)) {
    collectionsCache.set(restaurantId, createVouchersCollection(restaurantId));
  }
  return collectionsCache.get(restaurantId)!;
}
```

### Action helpers

Thin wrappers that write to the collection. Called from route components.

```ts
export function createRestaurant(values: RestaurantFormOutput) {
  return restaurantsCollection.insert({ /* optimistic shape */ } as Restaurant);
}

export function updateRestaurant(params: { id: string; values: RestaurantFormOutput }) {
  return restaurantsCollection.update(params.id, (draft) => {
    Object.assign(draft, params.values);
  });
}

export function archiveRestaurant(id: string) {
  return restaurantsCollection.update(id, (draft) => {
    draft.deleted_at = new Date().toISOString();
  });
}

export async function restoreRestaurant(id: string) {
  await restoreRestaurantFn({ data: id });
  restaurantsCollection.utils.writeBatch(() => {
    restaurantsCollection.utils.writeUpdate({ public_id: id, deleted_at: null });
  });
}

export function forceDeleteRestaurant(id: string) {
  return restaurantsCollection.delete(id);
}

export async function bulkArchiveRestaurants(ids: string[]) {
  if (ids.length === 0) return;
  await bulkArchiveRestaurantsFn({ data: ids });
  restaurantsCollection.utils.writeBatch(() => {
    for (const id of ids) {
      restaurantsCollection.utils.writeUpdate({ public_id: id, deleted_at: new Date().toISOString() });
    }
  });
}
```

### Type re-exports

Always re-export types at the bottom so consumers import from one place:

```ts
export type { Restaurant, RestaurantFormOutput, RestaurantSearch, PaginationMeta };
```

---

## Pagination meta normalization

The backend may return different field names across versions. Always normalize in `functions.ts`:

| Backend field   | Frontend field  |
|-----------------|-----------------|
| `current_page`  | `page`          |
| `total_pages`   | `totalPages`    |
| `total_count`   | `total`         |
| `per_page`      | `limit`         |

The `PaginationMeta` type is defined in `src/server/lib/types`.

---

## Common pitfalls

- Returning raw backend shape to UI — always normalize
- Missing `.inputValidator(...)` on a server function
- Importing from `functions.ts` directly in components — always go through `index.ts`
- Duplicating URL/header logic — use `getAuthJsonHeaders()` and `getApiBaseUrl()` everywhere
- Creating two separate `queryOptions` for the same data — route loader and component must share one
- Forgetting `return { refetch: false }` in `onInsert` — causes a redundant refetch after insert
