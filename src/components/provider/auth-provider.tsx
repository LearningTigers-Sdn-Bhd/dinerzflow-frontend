import { useQuery } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { createContext, useContext, useMemo } from "react";
import type { AuthUser } from "@/server/api/auth/functions";
import { sessionQueryOptions } from "@/server/api/auth/query";

type AuthContextValue = {
	session: AuthUser | null;
	status: "error" | "success" | "pending";
	isPending: boolean;
	isAuthenticated: boolean;
	error: Error | null;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
	const {
		data: session,
		status,
		error,
		isPending,
	} = useQuery(sessionQueryOptions);

	const value = useMemo<AuthContextValue>(
		() => ({
			session: session ?? null,
			status,
			isPending,
			isAuthenticated: Boolean(session),
			error: error instanceof Error ? error : null,
		}),
		[error, session, status, isPending],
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
