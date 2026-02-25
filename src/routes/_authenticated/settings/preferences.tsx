import { createFileRoute } from "@tanstack/react-router";
import PreferencesFeature from "@/features/settings/preferences";

export const Route = createFileRoute("/_authenticated/settings/preferences")({
	component: PreferencesFeature,
});
