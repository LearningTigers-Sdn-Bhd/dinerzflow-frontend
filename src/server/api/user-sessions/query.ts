import {
	queryOptions,
	useMutation,
	useQueryClient,
} from "@tanstack/react-query";
import { getUserSessionsFn, revokeUserSessionFn } from "./functions";

export const userSessionsQueryKey = ["user-sessions"] as const;

export const userSessionsQueryOptions = queryOptions({
	queryKey: userSessionsQueryKey,
	queryFn: () => getUserSessionsFn(),
});

export function useRevokeSessionMutation() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (id: number) => revokeUserSessionFn({ data: id }),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: userSessionsQueryKey });
		},
	});
}
