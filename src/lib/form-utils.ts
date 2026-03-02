// biome-ignore-all lint/suspicious/noExplicitAny: TanStack Form types are extremely complex when passed as props.
// Using 'any' here allows us to pass the form instance to sub-components without
// hitting the 12-generic-argument requirement or type mismatches.

/**
 * A simplified type for TanStack Form instances passed to sub-components.
 */
export type AnyForm = any;
