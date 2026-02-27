# useModal

Source: `src/hooks/use-modal.ts`

`useModal` returns modal actions from the global modal provider. Use it to open any modal — form modals, confirm modals, or custom content — from route components.

---

## API

```ts
const { open, close } = useModal();
```

### `open(config)`

Opens a modal with the given configuration.

| Field | Type | Description |
|-------|------|-------------|
| `title` | `string` | Modal heading |
| `description` | `string` | Modal subheading |
| `Content` | `ComponentType` | The component rendered inside the modal body |
| `payload` | `object` | Props passed to `Content` |
| `size` | `"sm" \| "md" \| "lg"` | Modal width (default: `"md"`) |

### `close()`

Closes the currently open modal.

---

## Where to call it

Always call `useModal` in the **route component**, not in feature UI components.

Route components own all modal orchestration. Feature components receive action functions via context.

---

## Form modal

```ts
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
```

For edit modals, pass `initialData` in the payload to pre-fill the form:

```ts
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
```

---

## Confirm modal

Use `ConfirmModal` for destructive actions. Always set `size: "sm"`.

```ts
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
```

### `ConfirmModal` payload fields

| Field | Type | Description |
|-------|------|-------------|
| `variant` | `"destructive" \| "outline" \| default` | Button style |
| `confirmLabel` | `string` | Confirm button text |
| `onConfirm` | `() => Promise<void>` | Called when user confirms |

---

## Lazy-loading form content

Always lazy-load form components to avoid including them in the initial bundle:

```ts
const LazyRestaurantForm = lazy(() =>
  import("@/features/restaurants/entry/form/restaurant-form").then(
    (module) => ({ default: module.RestaurantForm }),
  ),
);

const RestaurantFormModal = createLazyFormModal(LazyRestaurantForm);
```

`createLazyFormModal` wraps the lazy component with a `Suspense` boundary so the modal shell renders immediately while the form loads.

---

## Chaining modals

To open a second modal after closing the first (e.g. ownership transfer confirmation):

```ts
close(); // close the current modal first
open({
  title: "Transfer Ownership?",
  // ...
});
```

---

## Guidelines

- Keep `open(...)` payload minimal and typed
- Always call `close()` after a successful submit or confirm
- Never define modal content inline inside JSX-heavy page components
- Never call `useModal` inside feature UI components — pass action functions via context instead
- Wrap all action functions in `useMemo([open, close])` to prevent unnecessary re-renders
