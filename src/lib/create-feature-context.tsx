import { createContext, type ReactNode, useContext } from "react";

/**
 * Factory that produces a typed context, a Provider, and a hook — eliminating
 * the identical createContext / Provider / useX boilerplate repeated across features.
 *
 * Usage:
 *   const [useMyContext, MyProvider] = createFeatureContext<MyContextValue>("MyContext");
 */
export function createFeatureContext<TValue>(displayName: string) {
	const Context = createContext<TValue | null>(null);
	Context.displayName = displayName;

	function Provider({
		value,
		children,
	}: {
		value: TValue;
		children: ReactNode;
	}) {
		return <Context.Provider value={value}>{children}</Context.Provider>;
	}

	function useFeatureContext(): TValue {
		const ctx = useContext(Context);
		if (!ctx) {
			throw new Error(
				`use${displayName} must be used within ${displayName}Provider`,
			);
		}
		return ctx;
	}

	return [useFeatureContext, Provider] as const;
}
