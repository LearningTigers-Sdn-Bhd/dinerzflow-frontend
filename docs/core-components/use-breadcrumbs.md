# useBreadcrumbs

Source:

- `src/hooks/use-breadcrumbs.ts`

`useBreadcrumbs` is the page-level hook for breadcrumb registration.

## API

```ts
useBreadcrumbs(items: BreadcrumbListItem[])
```

`BreadcrumbListItem` is defined in `src/store/breadcrumbs-store`.

## Where to call it

Call in route page components (index/detail pages), for example:

```ts
useBreadcrumbs([
  { label: "Dashboard", link: "/dashboard" },
  { label: "Restaurants", link: null },
])
```

## Internal behavior

- generates a unique registration id with `useId()`
- registers on mount (`useEffect`)
- unregisters on unmount (cleanup)

This prevents stale breadcrumbs when navigating between pages.

## Good practices

- Keep breadcrumb list stable and route-specific
- Use `link: null` for current page item
- Avoid calling the hook conditionally
