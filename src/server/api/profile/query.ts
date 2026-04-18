import { useMutation, useQueryClient } from "@tanstack/react-query";
import { sessionQueryKey } from "@/server/api/auth/query";
import { updateProfileImageFn } from "./functions";

export function useUpdateProfileImageMutation() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (image: File | string | null) => {
			if (typeof image === "string") {
				// If it's a string (URL), we don't need to update it on the backend
				return Promise.resolve({ success: true, data: { image_url: image } });
			}
			const formData = new FormData();
			if (image instanceof File) {
				formData.append("image", image);
			} else {
				formData.append("image", "");
			}
			return updateProfileImageFn({ data: formData });
		},
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: sessionQueryKey });
		},
	});
}
