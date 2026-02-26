# Mutations in General

This guide explains mutation design in this project independently from any specific page.

## Mutation fundamentals

Use TanStack Query `useMutation` for all write operations:

- create
- update
- archive/delete
- restore
- bulk actions

## Canonical mutation shape

```ts
const mutation = useMutation({
  mutationFn: (payload: Input) => serverFunction({ data: payload }),
  onSuccess: () => {
    toast.success("Success")
    queryClient.invalidateQueries({ queryKey: ["feature"] })
  },
})
```

## What belongs in mutation hooks

- calling server functions
- success side effects (toast, invalidate, close modal)
- confirm modal wiring for destructive actions
- grouping related mutations for one feature

## Suggested structure

- `use-mutations.ts` for single-item flows
- `use-bulk-mutation.ts` for bulk flows

This structure is already used in restaurants feature.

## Destructive actions pattern

For archive/delete/force-remove:

1. open confirm modal
2. `onConfirm` calls mutation async
3. pass `isPending` to modal payload
4. on success, invalidate and close

## Bulk actions pattern

- filter selected rows in UI/config
- pass only valid ids to bulk mutation
- clear row selection on success

## Query invalidation guidance

- invalidate by stable feature key (example: `["restaurants"]`)
- avoid broad invalidation if not needed

## Error strategy

- do not swallow errors silently
- show failure through existing UI channel (modal/toast)
- only add optimistic updates when rollback is defined

## Anti-patterns

- calling server functions directly in page JSX
- mixing modal orchestration across many components
- forgetting selection reset after successful bulk actions
