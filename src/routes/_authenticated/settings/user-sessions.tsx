import { createFileRoute } from "@tanstack/react-router";
import UserSessionsFeature from "@/features/settings/user-sessions";
import { userSessionsQueryOptions } from "@/server/api/user-sessions/query";

export const Route = createFileRoute("/_authenticated/settings/user-sessions")({
	loader: ({ context }) =>
		context.queryClient.ensureQueryData(userSessionsQueryOptions),
	component: UserSessionsFeature,
});
