# Permissions Guide

How to define and use feature-scoped permissions in route components and feature UI.

Reference implementation: `src/features/restaurants/hooks/use-restaurant-permissions.ts`

---

## Two permission layers

| Layer | Hook | Scope |
|-------|------|-------|
| System-level | `useUserPermissions()` | Global session role (`super_admin`, `admin`, `organizer`, etc.) |
| Feature-level | `useRestaurantPermissions(restaurant)` | Per-record role (`restaurant_owner`, `restaurant_admin`, `restaurant_member`) |

---

## System-level permissions (`useUserPermissions`)

Use for top-level access checks that don't depend on a specific record.

```ts
const { isSystemStaff, isOrganizer } = useUserPermissions();
```

Available flags depend on the session role. Common ones:

- `isSystemStaff` — `super_admin` or `admin`
- `isOrganizer` — `organizer` role

---

## Feature-level permissions (`use-<feature>-permissions.ts`)

Create one permissions hook per feature that has per-record roles. It combines the system role with the record's `current_user_role` field.

### Location

```
src/features/<feature>/hooks/use-<feature>-permissions.ts
```

### Pattern

```ts
export function useRestaurantPermissions(restaurant: Restaurant) {
  const { isOrganizer } = useUserPermissions();
  const role = restaurant.current_user_role;

  const isSystemStaff = role === "super_admin" || role === "admin";
  const isRestaurantOwner = role === "restaurant_owner";
  const isRestaurantAdmin = role === "restaurant_admin";
  const isRestaurantMember = role === "restaurant_member";

  // Derive capabilities from role hierarchy
  const canEditRestaurant = isSystemStaff;
  const canArchiveRestaurant = isSystemStaff;

  const canAssignMember = isSystemStaff || isRestaurantOwner || isRestaurantAdmin;
  const canCreateMember = isSystemStaff || isRestaurantOwner || isRestaurantAdmin;

  const canViewVouchers =
    isSystemStaff || isOrganizer || isRestaurantOwner || isRestaurantAdmin || isRestaurantMember;
  const canCreateVouchers =
    isSystemStaff || isOrganizer || isRestaurantOwner || isRestaurantAdmin;
  const canEditVouchers =
    isSystemStaff || isOrganizer || isRestaurantOwner || isRestaurantAdmin;
  const canArchiveVouchers = isSystemStaff || isOrganizer || isRestaurantOwner;
  const canForceDeleteVouchers = isSystemStaff;

  // Function-based permission for row-level checks
  const canManageMember = (targetMember: RestaurantMember) => {
    if (isSystemStaff) return true;
    if (isRestaurantOwner) return true;
    if (isRestaurantAdmin) {
      return targetMember.role !== "owner" && targetMember.role !== "admin";
    }
    return false;
  };

  return {
    role,
    isSystemStaff,
    isRestaurantOwner,
    isRestaurantAdmin,
    isRestaurantMember,
    canEditRestaurant,
    canArchiveRestaurant,
    canAssignMember,
    canCreateMember,
    canManageMember,
    canViewVouchers,
    canCreateVouchers,
    canEditVouchers,
    canArchiveVouchers,
    canForceDeleteVouchers,
  };
}
```

### Rules

- Keep all permission logic in this hook — never inline role checks in components
- Use `isSystemStaff` as the base for admin-only capabilities
- Higher roles inherit all permissions of lower roles (owner > admin > member)
- Row-level permissions (e.g. `canManageMember`) are functions, not booleans

---

## Passing permissions to feature context

After calling the permissions hook in the route component, pass the relevant flags into the feature context:

```tsx
// In the route component
const { isSystemStaff, canAssignMember, canCreateMember, canManageMember } =
  useRestaurantPermissions(restaurant);

// Pass to context provider
<RestaurantTeamProvider
  value={{
    ...teamActions,
    permissions: { isSystemStaff, canAssignMember, canCreateMember, canManageMember },
  }}
>
```

Only pass the permissions that the feature subtree actually needs — keep the context type minimal.

---

## Context permission types

Define a `Permissions` type inside the context file:

```ts
export type RestaurantTeamPermissions = {
  isSystemStaff: boolean;
  canAssignMember: boolean;
  canCreateMember: boolean;
  canManageMember: (member: RestaurantMember) => boolean;
};

export type RestaurantTeamContextValue = {
  openAddModal: () => void;
  openEditModal: (member: RestaurantMember) => void;
  openRemoveConfirm: (member: RestaurantMember) => void;
  permissions: RestaurantTeamPermissions;
};
```

---

## Using permissions in feature components

Feature components read permissions from context, never from hooks directly:

```tsx
// In a feature component
const { permissions: { canAssignMember, canCreateMember } } = useRestaurantTeamContext();

// Conditionally render CTA
{canAssignMember && (
  <Button onClick={openAddModal}>Assign Member</Button>
)}
```

---

## Permission-gated routes (loader-level)

For pages that entire roles cannot access, check in the loader and redirect:

```ts
loader: async ({ context, params }) => {
  const session = await context.queryClient.ensureQueryData(sessionQueryOptions);
  const restaurant = await context.queryClient.ensureQueryData(
    restaurantQueryOptions(params.publicId),
  );

  if (!canViewVouchers(session?.role, restaurant.data.current_user_role)) {
    throw redirect({
      to: "/restaurants/$publicId",
      params: { publicId: params.publicId },
    });
  }
},
```

Also add a runtime guard in the component for cases where permissions change without a full navigation:

```tsx
if (!permissions.canViewVouchers) {
  throw redirect({ to: "/restaurants/$publicId", params: { publicId } });
}
```

---

## Column visibility based on permissions

Pass permissions into the column factory to conditionally include columns:

```ts
export const getRestaurantColumns = (
  isSystemStaff: boolean,
  actions: RestaurantActionHandlers,
): ColumnDef<Restaurant>[] => {
  const columns: ColumnDef<Restaurant>[] = [
    // always-visible columns
  ];

  if (isSystemStaff) {
    columns.push(
      { accessorKey: "status", /* ... */ },
      { accessorKey: "payment_status", /* ... */ },
      { id: "actions", cell: ({ row }) => <RestaurantActionMenu ... /> },
    );
  }

  return columns;
};
```

---

## Row-level action visibility

In action menus, use the record's own state to determine which actions to show:

```tsx
export function RestaurantActionMenu({ restaurant, actions }: { ... }) {
  const isArchived = restaurant.deleted_at !== null;

  return (
    <DropdownMenuContent>
      <DropdownMenuItem onClick={() => actions.onEdit(restaurant)}>Edit</DropdownMenuItem>
      {isArchived ? (
        <>
          <DropdownMenuItem onClick={() => actions.onRestore(restaurant)}>Restore</DropdownMenuItem>
          <DropdownMenuItem onClick={() => actions.onForceDelete(restaurant)}>Delete Permanently</DropdownMenuItem>
        </>
      ) : (
        <DropdownMenuItem onClick={() => actions.onArchive(restaurant)}>Archive</DropdownMenuItem>
      )}
    </DropdownMenuContent>
  );
}
```

---

## Summary

| Where | What to use |
|-------|-------------|
| Route component | `useUserPermissions()` + `useFeaturePermissions(record)` |
| Context provider | Pass only needed flags as `permissions: { ... }` |
| Feature components | Read from `useFeatureContext().permissions` |
| Column factory | Accept `isSystemStaff` as a parameter |
| Action menus | Use record state (`deleted_at`, etc.) for row-level visibility |
| Route loader | Check permissions, redirect if unauthorized |
