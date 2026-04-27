import {
	queryOptions,
	useMutation,
	useQuery,
	useQueryClient,
} from "@tanstack/react-query";
import { permissionsQueryKey } from "@/server/api/permissions";
import { getProfileFn } from "@/server/api/profile/functions";
import { loginFn, logoutFn, registerFn } from "./functions";
import type { LoginPayload, RegisterPayload } from "./schema";

export const sessionQueryKey = ["auth", "session"] as const;

export const sessionQueryOptions = queryOptions({
	queryKey: sessionQueryKey,
	queryFn: () => getProfileFn(),
	staleTime: 60_000,
});

export function useSessionQuery() {
	return useQuery(sessionQueryOptions);
}

export function useLoginMutation() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (payload: LoginPayload) => loginFn({ data: payload }),
		onSuccess: async (data) => {
			queryClient.clear();
			queryClient.setQueryData(sessionQueryKey, data.data);
			queryClient.invalidateQueries({ queryKey: permissionsQueryKey });
		},
	});
}

export function useRegisterMutation() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (payload: RegisterPayload) => registerFn({ data: payload }),
		onSuccess: async (data) => {
			queryClient.clear();
			queryClient.setQueryData(sessionQueryKey, data.data);
			queryClient.invalidateQueries({ queryKey: permissionsQueryKey });
		},
	});
}

export function useLogoutMutation() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: () => logoutFn(),
		onSuccess: () => {
			queryClient.removeQueries({ queryKey: permissionsQueryKey });
			queryClient.setQueryData(sessionQueryKey, null);
			queryClient.clear();
		},
	});
}
