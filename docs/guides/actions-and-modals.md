# Actions and Modals Guide

How to wire modal actions (create, edit, archive, restore, force-delete, bulk) in route components.

Reference implementation: `src/routes/_authenticated/restaurants/index.tsx`

---

## Architecture overview

All modal actions live in the route component, not in feature UI components.

```
Route component
  ├── defines all open* action functions (useMemo)
  ├── wraps feature tree in <FeatureActionsProvider value={...}>
  └── feature UI components consume actions via useFeatureActions()
```

This keeps feature components declarative and free of business logic.

---

## The `useMemo` pattern for actions

All action functions are defined inside a single `useMemo` with `[open, close]` as dependencies. This prevents unnecessary re-renders when the route re-renders for other reasons.

```ts
const { open, close } = useModal();

const restaurantActions = useMemo(() => ({
  openCreateModal: () => { ... },
  openEditModal: (restaurant: Restaurant) => { ... },
  openArchiveConfirm: (restaurant: Restaurant) => { ... },
  // ...
}), [open, close]);
```

If an action also depends on runtime data (e.g. `publicId`, `allMembers`), add those to the dependency array:

```ts
const teamActions = useMemo(() => ({
  openEditModal: (member: RestaurantMember) => { ... },
}), [open, close, publicId, allMembers, isSystemStaff]);
```

---

## Form modal (create / edit)

### Lazy-load the form

Always lazy-load form components to keep the initial bundle small:

```ts
const LazyRestaurantForm = lazy(() =>
  import("@/features/restaurants/entry/form/restaurant-form").then(
    (module) => ({ default: module.RestaurantForm }),
  ),
);

const RestaurantFormModal = createLazyFormModal(LazyRestaurantForm);
```

### Create action

```ts
openCreateModal: () => {
  open({
    title: "Create Restaurant",
    description: "Add a new business location.",
    Content: RestaurantFormModal,
    payload: {
      onSubmit: async (values: RestaurantFormOutput) => {
        await createRestaurant(values).isPersisted.promise;
        toast.success("Restaurant created successfully");
        close();
      },
    },
  });
},
```

### Edit action

```ts
openEditModal: (restaurant: Restaurant) => {
  open({
    title: "Edit Restaurant",
    description: "Update restaurant details.",
    Content: RestaurantFormModal,
    payload: {
      initialData: restaurant,
      onSubmit: async (values: RestaurantFormOutput) => {
        await updateRestaurant({ id: restaurant.public_id, values }).isPersisted.promise;
        toast.success("Restaurant updated successfully");
        close();
      },
    },
  });
},
```

> Pass `initialData` to pre-fill the form for edits. The form component reads this from `payload`.

---

## Confirm modal (destructive actions)

Use `ConfirmModal` for archive, restore, and force-delete. Always set `size: "sm"`.

### Archive

```ts
openArchiveConfirm: (restaurant: Restaurant) => {
  open({
    title: "Archive Restaurant?",
    description: `Are you sure you want to archive "${restaurant.name}"?`,
    size: "sm",
    Content: ConfirmModal,
    payload: {
      variant: "destructive",
      confirmLabel: "Archive",
      onConfirm: async () => {
        await archiveRestaurant(restaurant.public_id).isPersisted.promise;
        toast.success("Restaurant archived successfully");
      },
    },
  });
},
```

### Restore

```ts
openRestoreConfirm: (restaurant: Restaurant) => {
  open({
    title: "Restore Restaurant?",
    description: `Are you sure you want to restore "${restaurant.name}"?`,
    size: "sm",
    Content: ConfirmModal,
    payload: {
      confirmLabel: "Restore",
      onConfirm: async () => {
        await restoreRestaurant(restaurant.public_id);
        toast.success("Restaurant restored successfully");
      },
    },
  });
},
```

> `restore` does not return a transaction — await the plain async function, no `.isPersisted.promise`.

### Force-delete

```ts
openForceDeleteConfirm: (restaurant: Restaurant) => {
  open({
    title: "Permanently Delete?",
    description: `DANGER: Are you sure you want to permanently delete "${restaurant.name}"? This action cannot be undone.`,
    size: "sm",
    Content: ConfirmModal,
    payload: {
      variant: "destructive",
      confirmLabel: "Delete Permanently",
      onConfirm: async () => {
        await forceDeleteRestaurant(restaurant.public_id).isPersisted.promise;
        toast.success("Restaurant permanently deleted");
      },
    },
  });
},
```

---

## Bulk confirm modals

Bulk actions receive an `ids` array and an optional `onSuccess` callback. The callback is used to reset row selection in the table.

```ts
openBulkArchiveConfirm: (ids: string[], onSuccess?: () => void) => {
  open({
    title: "Archive Selected?",
    description: `Are you sure you want to archive ${ids.length} selected restaurant${ids.length > 1 ? "s" : ""}?`,
    size: "sm",
    Content: ConfirmModal,
    payload: {
      variant: "destructive",
      confirmLabel: "Archive Selected",
      onConfirm: async () => {
        await bulkArchiveRestaurants(ids);
        toast.success("Selected restaurants archived successfully");
        onSuccess?.();
        close();
      },
    },
  });
},
```

> Always call `onSuccess?.()` before `close()` so selection resets before the modal closes.

---

## Chained modals (ownership transfer pattern)

When an action requires a second confirmation, close the first modal and open a new one:

```ts
onSubmit: async (values: { role: string }) => {
  const isTransferringOwnership = values.role === "owner";
  const existingOwner = allMembers.find((m) => m.role === "owner" && m.id !== member.id);

  if (isTransferringOwnership && existingOwner) {
    close(); // close the edit form
    open({
      title: "Transfer Ownership?",
      description: `"${existingOwner.user_details.name}" is the current owner. Proceeding will demote them.`,
      size: "sm",
      Content: ConfirmModal,
      payload: {
        variant: "destructive",
        confirmLabel: "Transfer Ownership",
        onConfirm: async () => {
          await doUpdate(values.role);
        },
      },
    });
    return;
  }

  await doUpdate(values.role);
},
```

---

## Awaiting collection transactions

Collection mutations return a transaction object. Use `.isPersisted.promise` to wait for server confirmation before showing a success toast and closing the modal:

```ts
// insert / update / delete via collection
await createRestaurant(values).isPersisted.promise;
await updateRestaurant({ id, values }).isPersisted.promise;
await archiveRestaurant(id).isPersisted.promise;
await forceDeleteRestaurant(id).isPersisted.promise;

// restore — plain async, no transaction
await restoreRestaurant(id);

// bulk — plain async, no transaction
await bulkArchiveRestaurants(ids);
```

---

## Error handling in modals

For actions that can fail with a user-facing message (e.g. assigning a member who already exists), wrap in try/catch and show a toast:

```ts
onSubmit: async (values: AddMemberValues) => {
  try {
    await addRestaurantMember(publicId, values);
    toast.success("Team member assigned successfully");
    close();
  } catch (error) {
    toast.error(
      error instanceof Error ? error.message : "Failed to assign team member",
    );
  }
},
```

For collection mutations (insert/update/delete), errors propagate automatically — no try/catch needed unless you need custom messaging.

---

## Context provider pattern

After defining all actions, pass them to the feature context provider:

```tsx
<RestaurantsActionsProvider
  value={{
    ...restaurantActions,
    permissions: { isSystemStaff },
  }}
>
  <RestaurantsHeader />
  <RestaurantsTable data={paginatedData} search={search} pageCount={pageCount} />
</RestaurantsActionsProvider>
```

The context type must include both action functions and a `permissions` object. Feature components read permissions from context to conditionally render UI.

### Creating a feature context

Use `createFeatureContext` from `@/lib/create-feature-context` instead of manually writing `createContext / Provider / useX` for every feature:

```ts
import { createFeatureContext } from "@/lib/create-feature-context";

export type StoresActionsContextValue = {
  openCreateModal: () => void;
  openEditModal: (store: Store) => void;
  // ...
  permissions: { isSystemStaff: boolean };
};

export const [useStoresActions, StoresActionsProvider] =
  createFeatureContext<StoresActionsContextValue>("StoresActions");
```

The factory returns a `[useHook, Provider]` tuple. The hook throws with a clear message if used outside the provider. The `displayName` string is used in both the error message and React DevTools.

---

## Confirm modal variants

| Variant       | Use case                        |
|---------------|---------------------------------|
| `destructive` | archive, force-delete           |
| `outline`     | restore                         |
| _(default)_   | neutral confirmations           |

---

## Common pitfalls

- Defining actions outside `useMemo` — causes unnecessary re-renders
- Calling `close()` before `onSuccess?.()` — selection won't reset
- Using `.isPersisted.promise` on `restore` or bulk helpers — they are plain async functions, not transactions
- Opening a modal from JSX directly — always define actions in the route component and pass via context
- Forgetting `close()` after a successful form submit — modal stays open
