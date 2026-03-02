# Sub-Resource Feature Guide

How to build a detail page with a sidebar layout and nested sub-resource pages (team, vouchers, etc.).

Reference implementation:

- `src/routes/_authenticated/restaurants/$publicId/`
- `src/features/restaurants/layout/restaurants-layout.tsx`
- `src/features/restaurants/overview/`
- `src/features/restaurants/restaurant-team/`
- `src/features/restaurants/vouchers/`

---

## Route structure

A detail section uses a nested route tree:

```
src/routes/_authenticated/<feature>/$publicId/
  route.tsx        — layout shell: loads parent record, renders layout + Outlet
  index.tsx        — overview/detail page
  team.tsx         — sub-resource page (team members)
  vouchers.tsx     — sub-resource page (vouchers)
```

---

## Layout route (`$publicId/route.tsx`)

Responsibilities:

1. Parse and validate the `$publicId` param
2. Prefetch the parent record in the loader
3. Handle 403/404 by redirecting to the list
4. Render the layout component with `<Outlet />`

```tsx
const restaurantParamsSchema = z.object({
  publicId: z.string().trim().min(1),
});

export const Route = createFileRoute("/_authenticated/restaurants/$publicId")({
  params: {
    parse: (params) => restaurantParamsSchema.parse(params),
  },
  loader: async ({ context, params }) => {
    try {
      await context.queryClient.ensureQueryData(
        restaurantQueryOptions(params.publicId),
      );
    } catch (error) {
      if (isForbiddenOrNotFoundError(error)) {
        throw redirect({ to: "/restaurants" });
      }
      throw error;
    }
  },
  component: RouteComponent,
});

function RouteComponent() {
  const { publicId } = Route.useParams();
  useSuspenseQuery(restaurantQueryOptions(publicId));

  return (
    <RestaurantsLayout publicId={publicId}>
      <Outlet />
    </RestaurantsLayout>
  );
}
```

> `useSuspenseQuery` in the route component keeps the parent record in the React Query cache and makes it available to child routes via `useSuspenseQuery` without a second network request.

---

## Layout component (`layout/<feature>-layout.tsx`)

Renders the sidebar navigation and the `children` slot. Does not fetch data.

```tsx
export function RestaurantsLayout({ publicId, children }: { publicId: string; children: React.ReactNode }) {
  const navItems = useMemo(() => [
    { title: "Overview", href: `/restaurants/${publicId}`, icon: LayoutDashboard },
    { title: "Team", href: `/restaurants/${publicId}/team`, icon: Users },
    { title: "Vouchers", href: `/restaurants/${publicId}/vouchers`, icon: Ticket },
  ], [publicId]);

  return (
    <div className="flex flex-col gap-8 py-6">
      {/* Mobile: dropdown nav */}
      {/* Desktop: sidebar nav */}
      <div className="grid grid-cols-1 gap-10 md:grid-cols-5">
        <aside className="hidden md:block md:col-span-1">
          {/* nav links */}
        </aside>
        <main className="md:col-span-4">{children}</main>
      </div>
    </div>
  );
}
```

Add new sub-resource pages by adding an entry to `navItems`.

---

## Overview page (`$publicId/index.tsx`)

The detail/overview page for the parent record. Pattern:

1. Read `publicId` from params
2. Subscribe to the parent record via `useSuspenseQuery`
3. Derive permissions from `useRestaurantPermissions(restaurant)`
4. Define all actions in `useMemo([open, close])`
5. Register breadcrumbs with `useBreadcrumbs`
6. Wrap feature tree in a context provider

```tsx
export const Route = createFileRoute("/_authenticated/restaurants/$publicId/")({
  component: RouteComponent,
});

function RouteComponent() {
  const { publicId } = Route.useParams();
  const { data: rawData } = useSuspenseQuery(restaurantQueryOptions(publicId));
  const restaurant = rawData.data;
  const { canEditRestaurant } = useRestaurantPermissions(restaurant);
  const { open, close } = useModal();

  const actions = useMemo(() => ({
    openEditModal: (r: Restaurant) => { /* ... */ },
    openArchiveConfirm: (r: Restaurant) => { /* ... */ },
    openRestoreConfirm: (r: Restaurant) => { /* ... */ },
    openForceDeleteConfirm: (r: Restaurant) => { /* ... */ },
  }), [open, close]);

  const breadcrumbs = useMemo(() => [
    { label: "Dashboard", link: "/dashboard" },
    { label: "Restaurants", link: "/restaurants" },
    { label: restaurant.name, link: null },
  ], [restaurant.name]);
  useBreadcrumbs(breadcrumbs);

  return (
    <OverviewProvider value={{ ...actions, permissions: { canEditRestaurant } }}>
      <div className="space-y-6">
        <OverviewHeader restaurant={restaurant} />
        <div className="grid gap-6 md:grid-cols-3 lg:grid-cols-4">
          <div className={canEditRestaurant ? "md:col-span-2 lg:col-span-3" : "md:col-span-3 lg:col-span-4"}>
            <OverviewDetails restaurant={restaurant} />
          </div>
          {canEditRestaurant && (
            <div className="md:col-span-1">
              <QuickActions restaurant={restaurant} />
            </div>
          )}
        </div>
      </div>
    </OverviewProvider>
  );
}
```

> No sub-resource page inside a layout route uses `<Main>`. The `RestaurantsLayout` (or equivalent layout component) already provides the outer wrapper (`py-6`, grid, `col-span-4` slot). Wrapping with `<Main>` adds extra `px-4 py-6` padding and a max-width constraint that breaks the layout alignment.

---

## Sub-resource page (e.g. `$publicId/team.tsx`)

A sub-resource page follows the same pattern as the index page but:

1. Has its own `validateSearch` + `loaderDeps` + loader for the sub-resource data
2. Includes `search: { middlewares: [stripSearchParams(defaults)] }` to keep the URL clean
3. Reads the parent record from cache (already loaded by the layout route)
4. Subscribes to the sub-resource collection via `useLiveSuspenseQuery`
5. Applies client-side filter + pagination via `useClientPaginatedFilter`
6. Breadcrumbs include the parent record name with a link

```tsx
import { zodValidator } from "@tanstack/zod-adapter";

export const Route = createFileRoute("/_authenticated/restaurants/$publicId/team")({
  validateSearch: zodValidator(restaurantMemberSearchSchema),
  search: {
    middlewares: [stripSearchParams(restaurantMemberSearchDefaults)],
  },
  loaderDeps: ({ search }) => ({ search }),
  loader: async ({ context, params, deps }) => {
    try {
      await context.queryClient.ensureQueryData(
        restaurantTeamQueryOptions(params.publicId, deps.search),
      );
    } catch (error) {
      if (isForbiddenOrNotFoundError(error)) {
        throw redirect({ 
          to: "/restaurants", 
          search: restaurantSearchDefaults 
        });
      }
      throw error;
    }
  },
  component: RouteComponent,
});

function RouteComponent() {
  const { publicId } = Route.useParams();
  const search = Route.useSearch();
  const { open, close } = useModal();

  // Parent record — already in cache from layout route loader
  const { data: restaurantData } = useSuspenseQuery(restaurantQueryOptions(publicId));
  const restaurant = restaurantData.data;
  const { isSystemStaff, canAssignMember, canCreateMember, canManageMember } =
    useRestaurantPermissions(restaurant);

  // Live sub-resource data
  const { data: allMembers } = useLiveSuspenseQuery(
    (q) => q.from({ m: getRestaurantTeamCollection(publicId) }),
    [publicId],
  );

  // Client-side filter
  const filterMembers = useCallback((items: RestaurantMember[], s: RestaurantMemberSearch) => {
    let result = items;
    if (s.q) {
      const q = s.q.toLowerCase();
      result = result.filter(
        (m) => m.user_details.name.toLowerCase().includes(q) ||
               m.user_details.email.toLowerCase().includes(q),
      );
    }
    if (s.role && s.role !== "all") {
      result = result.filter((m) => m.role === s.role);
    }
    return result;
  }, []);

  const { paginatedData, pageCount } = useClientPaginatedFilter(
    allMembers as RestaurantMember[],
    search,
    filterMembers,
  );

  // Actions
  const teamActions = useMemo(() => ({
    openAddModal: () => { /* ... */ },
    openEditModal: (member: RestaurantMember) => { /* ... */ },
    openRemoveConfirm: (member: RestaurantMember) => { /* ... */ },
  }), [open, close, publicId, allMembers, isSystemStaff]);

  // Breadcrumbs — include parent with a link
  const breadcrumbs = useMemo(() => [
    { label: "Dashboard", link: "/dashboard" },
    { label: "Restaurants", link: "/restaurants" },
    { label: restaurant.name, link: `/restaurants/${publicId}` },
    { label: "Team", link: null },
  ], [restaurant.name, publicId]);
  useBreadcrumbs(breadcrumbs);

  // Do NOT wrap in <Main> — RestaurantsLayout already provides the outer wrapper.
  return (
    <RestaurantTeamProvider
      value={{
        ...teamActions,
        permissions: { isSystemStaff, canAssignMember, canCreateMember, canManageMember },
      }}
    >
      <div className="space-y-6">
        <RestaurantTeamHeader />
        <RestaurantTeamTable data={paginatedData} search={search} pageCount={pageCount} />
      </div>
    </RestaurantTeamProvider>
  );
}
```

> `RestaurantTeamProvider` and `useRestaurantTeamContext` are generated by `createFeatureContext` — see the [Actions and Modals guide](./actions-and-modals.md#creating-a-feature-context).

> **Never use `<Main>` in sub-resource pages.** `<Main>` is only for top-level index pages (e.g. `src/routes/_authenticated/restaurants/index.tsx`) that render outside any layout route. Sub-resource pages live inside `$publicId/route.tsx` which renders `RestaurantsLayout` → `<main className="md:col-span-4">` — adding `<Main>` on top doubles the padding and breaks alignment with the Team and Overview pages.

---

## Permission-gated sub-resource pages

Some sub-resource pages are only accessible to certain roles. Check permissions in the loader and redirect if unauthorized:

```ts
loader: async ({ context, params, deps }) => {
  try {
    const session = await context.queryClient.ensureQueryData(sessionQueryOptions);
    const restaurantResponse = await context.queryClient.ensureQueryData(
      restaurantQueryOptions(params.publicId),
    );

    if (!canViewVouchers(session?.role, restaurantResponse.data.current_user_role)) {
      throw redirect({
        to: "/restaurants/$publicId",
        params: { publicId: params.publicId },
      });
    }

    await context.queryClient.ensureQueryData(
      vouchersListQueryOptions(params.publicId, deps.search),
    );
  } catch (error) {
    if (isForbiddenOrNotFoundError(error)) {
      throw redirect({ to: "/restaurants" });
    }
    throw error;
  }
},
```

Also guard in the component for runtime permission changes:

```tsx
if (!permissions.canViewVouchers) {
  throw redirect({ to: "/restaurants/$publicId", params: { publicId } });
}
```

---

## Sub-resource collection pattern

Sub-resource collections are scoped by parent ID. Use a factory + cache pattern:

```ts
function createTeamCollection(restaurantId: string) {
  return createCollection(queryCollectionOptions<RestaurantMember>({
    id: `restaurant-team-${restaurantId}`,
    queryKey: teamKeys.lists(restaurantId),
    queryClient,
    getKey: (item) => String(item.id),
    queryFn: async () => { /* fetch all members */ },
    onInsert: async ({ transaction }) => { /* ... */ },
    onUpdate: async ({ transaction }) => { /* ... */ },
    onDelete: async ({ transaction }) => { /* ... */ },
  }));
}

const teamCollectionsCache = new Map<string, ReturnType<typeof createTeamCollection>>();

export function getRestaurantTeamCollection(restaurantId: string) {
  if (!teamCollectionsCache.has(restaurantId)) {
    teamCollectionsCache.set(restaurantId, createTeamCollection(restaurantId));
  }
  return teamCollectionsCache.get(restaurantId)!;
}
```

---

## Feature folder structure for sub-resources

```
src/features/<parent>/
  layout/
    <parent>-layout.tsx           — sidebar nav layout
  overview/
    header.tsx
    overview.tsx
    quick-actions.tsx
    overview-context.tsx          — typed context (createFeatureContext)
  <sub-resource>/
    header.tsx
    table.tsx                     — uses DataTableLayout + useEnsurePageInRange
    card.tsx
    <sub-resource>-context.tsx    — typed context (createFeatureContext)
    data/
      control.ts
      columns.tsx
      action-menu.tsx
    form/
      <sub-resource>-form.tsx
    hooks/
      use-<sub-resource>-table-url-state.ts
      use-<sub-resource>-table-config.ts
  hooks/
    use-<parent>-permissions.ts   — shared permission hook for all sub-pages
```

---

## Breadcrumb depth

| Page level        | Breadcrumb shape                                              |
|-------------------|---------------------------------------------------------------|
| Index page        | Dashboard → Feature (link: null)                             |
| Detail/overview   | Dashboard → Feature → Record name (link: null)               |
| Sub-resource page | Dashboard → Feature → Record name (link) → Sub-page (link: null) |

Always wrap the breadcrumb array in `useMemo` to keep the reference stable.
