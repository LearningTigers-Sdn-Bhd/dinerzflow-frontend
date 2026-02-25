import type { ReactNode } from "react";
import { createContext, useContext, useMemo } from "react";
import type { AuthUser } from "@/server/api/auth/functions";
import { useSessionQuery } from "@/server/api/auth/query";

type AuthContextValue = {
	session: AuthUser | null;
	status: "pending" | "error" | "success";
	isPending: boolean;
	isAuthenticated: boolean;
	error: Error | null;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
	const { data: session, status, isPending, error } = useSessionQuery();

	const value = useMemo<AuthContextValue>(
		() => ({
			session: session ?? null,
			status,
			isPending,
			isAuthenticated: Boolean(session),
			error: error instanceof Error ? error : null,
		}),
		[error, isPending, session, status],
	);

	return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
	const context = useContext(AuthContext);

	if (!context) {
		throw new Error("useAuth must be used within an AuthProvider");
	}

	return context;
}
