import { useMutation } from "@tanstack/react-query";
import { uploadImageFn } from "./functions";

export function useUploadImageMutation() {
	return useMutation({
		mutationFn: (formData: FormData) => uploadImageFn({ data: formData }),
	});
}
