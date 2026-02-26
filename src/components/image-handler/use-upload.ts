import { toast } from "sonner";
import { useUploadImageMutation } from "@/server/api/image-upload/query";

export type UploadImageOptions = {
	folder?: string;
	slug?: string;
};

export function useImageUpload() {
	const uploadMutation = useUploadImageMutation();

	const upload = async (file: File, options?: UploadImageOptions) => {
		const formData = new FormData();
		formData.append("image", file);
		if (options?.folder) formData.append("folder", options.folder);
		if (options?.slug) formData.append("slug", options.slug);

		try {
			const result = await uploadMutation.mutateAsync(formData);
			return result;
		} catch (error) {
			toast.error(
				error instanceof Error ? error.message : "Failed to upload image",
			);
			throw error;
		}
	};

	return {
		upload,
		isPending: uploadMutation.isPending,
		error: uploadMutation.error,
		data: uploadMutation.data,
	};
}
