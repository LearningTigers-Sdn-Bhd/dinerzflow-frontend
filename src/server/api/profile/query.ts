import { useMutation, useQueryClient } from "@tanstack/react-query";
import { sessionQueryKey } from "@/server/api/auth/query";
import { updateProfileImageFn } from "./functions";

export function useUpdateProfileImageMutation() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (imageToken: string) =>
			updateProfileImageFn({ data: imageToken }),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: sessionQueryKey });
		},
	});
}
