# useModal

Source:

- `src/hooks/use-modal.ts`

`useModal` returns modal actions from the global modal provider.

## Typical API

- `open({ title, description, Content, payload, ... })`
- `close()`

## Usage pattern in this codebase

Use inside feature mutation hooks, not page components.

Why:

- keeps page UI declarative
- keeps mutation side effects in one place
- ensures consistent confirm/create/edit modal behavior

## Example

```ts
const { open, close } = useModal()

open({
  title: "Create Restaurant",
  description: "Add a new business location.",
  Content: RestaurantForm,
  payload: {
    onSubmit: (values) => createMutation.mutate(values),
  },
})
```

## Confirm modal pattern

For destructive actions:

- open `ConfirmModal`
- pass `onConfirm` async callback
- pass mutation pending state (`isPending`)

## Guidelines

- Keep `open(...)` payload minimal and typed
- Always close modal after successful submit/confirm
- Avoid inline modal definitions inside JSX-heavy page components
