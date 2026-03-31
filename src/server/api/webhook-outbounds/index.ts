import {
	queryOptions,
	useMutation,
	useQueryClient,
} from "@tanstack/react-query";
import { getWebhookOutboundsFn, updateWebhookOutboundFn } from "./functions";
import type { UpdateWebhookOutboundInput } from "./schema";

export const webhookOutboundKeys = {
	all: ["webhook-outbounds"] as const,
	lists: (publicId: string) =>
		[...webhookOutboundKeys.all, "list", publicId] as const,
};

export const webhookOutboundListOptions = (publicId: string) =>
	queryOptions({
		queryKey: webhookOutboundKeys.lists(publicId),
		queryFn: async () => {
			const result = await getWebhookOutboundsFn({ data: { publicId } });
			return result.data ?? [];
		},
	});

export function useUpdateWebhookOutboundMutation(publicId: string) {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (data: UpdateWebhookOutboundInput) =>
			updateWebhookOutboundFn({ data: { publicId, data } }),
		onSuccess: () => {
			queryClient.invalidateQueries({
				queryKey: webhookOutboundKeys.lists(publicId),
			});
		},
	});
}
