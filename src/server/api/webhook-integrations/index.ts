import {
	queryOptions,
	useMutation,
	useQueryClient,
} from "@tanstack/react-query";
import {
	getWebhookIntegrationsFn,
	updateWebhookIntegrationFn,
} from "./functions";
import type { UpdateWebhookIntegrationInput } from "./schema";

export const webhookIntegrationKeys = {
	all: ["webhook-integrations"] as const,
	lists: (publicId: string) =>
		[...webhookIntegrationKeys.all, "list", publicId] as const,
};

export const webhookIntegrationListOptions = (publicId: string) =>
	queryOptions({
		queryKey: webhookIntegrationKeys.lists(publicId),
		queryFn: () => getWebhookIntegrationsFn({ data: { publicId } }),
	});

export function useUpdateWebhookIntegrationMutation(publicId: string) {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (data: UpdateWebhookIntegrationInput) =>
			updateWebhookIntegrationFn({ data: { publicId, data } }),
		onSuccess: () => {
			queryClient.invalidateQueries({
				queryKey: webhookIntegrationKeys.lists(publicId),
			});
		},
	});
}
