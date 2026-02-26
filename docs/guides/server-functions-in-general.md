# Server Functions in General

This guide covers server functions as a standalone topic.

## What is a server function?

A server function is the typed boundary between UI and backend API.

Location pattern:

- `src/server/api/<feature>/functions.ts`

## Core principles

- validate all inputs
- centralize auth/header handling
- normalize backend response shape
- keep UI components unaware of transport details

## Basic examples

### 1) Basic GET

```ts
export const getItemsFn = createServerFn({ method: "GET" })
  .inputValidator((data: ItemSearch) => data)
  .handler(async ({ data }) => {
    const response = await ky.get(`${getApiBaseUrl()}/api/v1/items`, {
      headers: getAuthJsonHeaders(),
      searchParams: data,
    })
    return response.json()
  })
```

### 2) Basic POST

```ts
export const createItemFn = createServerFn({ method: "POST" })
  .inputValidator((data: ItemFormValues) => data)
  .handler(async ({ data }) => {
    return ky
      .post(`${getApiBaseUrl()}/api/v1/items`, {
        headers: getAuthJsonHeaders(),
        json: { item: data },
      })
      .json()
  })
```

## Headers and auth

Use shared helpers, do not handcraft headers everywhere:

- `getAuthJsonHeaders()` for authenticated JSON requests
- `getApiBaseUrl()` for base URL consistency

## Environment usage

Read env-derived config through server helpers (for example base URL helpers), not directly from UI code.

Keep env-dependent logic in server layer.

## Pagination response normalization

When backend and frontend shapes differ, normalize in `functions.ts`.

Example in current code:

- backend meta: `current_page`, `total_pages`, `total_count`, `per_page`
- frontend meta: `page`, `totalPages`, `total`, `limit`

This is already implemented in:

- `src/server/api/restaurants/functions.ts`

## Recommended file split

- `schema.ts`: zod + types + defaults
- `functions.ts`: server functions + normalization
- `queries.ts`: React Query `queryOptions`

## Error handling guidance

- let HTTP failures propagate unless feature needs custom mapping
- avoid swallowing errors silently
- keep user-facing handling in mutation/query consumer layer

## Common pitfalls

- returning raw backend shape directly to UI
- missing `.inputValidator(...)`
- duplicating URL/header logic in multiple files
- mixing API calls directly inside components
