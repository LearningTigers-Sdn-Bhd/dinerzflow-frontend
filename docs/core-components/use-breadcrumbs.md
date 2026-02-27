# useBreadcrumbs

Source: `src/hooks/use-breadcrumbs.ts`

`useBreadcrumbs` registers a breadcrumb trail for the current page. The global breadcrumb component reads from the store and renders the trail automatically.

---

## API

```ts
useBreadcrumbs(items: BreadcrumbListItem[])
```

`BreadcrumbListItem` is defined in `src/store/breadcrumbs-store`:

```ts
type BreadcrumbListItem = {
  label: string;
  link: string | null;
};
```

Use `link: null` for the current page (renders as plain text, not a link).

---

## Where to call it

Call in route page components only — index pages, detail pages, and sub-resource pages.

```ts
const breadcrumbs = useMemo(() => [
  { label: "Dashboard", link: "/dashboard" },
  { label: "Restaurants", link: null },
], []);
useBreadcrumbs(breadcrumbs);
```

---

## Breadcrumb depth by page type

| Page type | Shape |
|-----------|-------|
| Index page | `Dashboard → Feature (link: null)` |
| Detail/overview | `Dashboard → Feature → Record name (link: null)` |
| Sub-resource page | `Dashboard → Feature → Record name (link) → Sub-page (link: null)` |

### Index page

```ts
const breadcrumbs = useMemo(() => [
  { label: "Dashboard", link: "/dashboard" },
  { label: "Restaurants", link: null },
], []);
```

### Detail/overview page

```ts
const breadcrumbs = useMemo(() => [
  { label: "Dashboard", link: "/dashboard" },
  { label: "Restaurants", link: "/restaurants" },
  { label: restaurant.name, link: null },
], [restaurant.name]);
```

### Sub-resource page

```ts
const breadcrumbs = useMemo(() => [
  { label: "Dashboard", link: "/dashboard" },
  { label: "Restaurants", link: "/restaurants" },
  { label: restaurant.name, link: `/restaurants/${publicId}` },
  { label: "Team", link: null },
], [restaurant.name, publicId]);
```

---

## Internal behavior

- Generates a unique registration ID with `useId()`
- Registers on mount via `useEffect`
- Unregisters on unmount (cleanup)

This prevents stale breadcrumbs when navigating between pages.

---

## Guidelines

- Always wrap the breadcrumb array in `useMemo` — keeps the reference stable and avoids re-registering on every render
- Include dynamic values (record name, publicId) in the `useMemo` dependency array
- Never call the hook conditionally
- Never call the hook in feature UI components — only in route page components
