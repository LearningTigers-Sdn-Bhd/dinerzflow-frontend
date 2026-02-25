import { createFileRoute } from "@tanstack/react-router";
import ProfileFeature from "@/features/settings/profile";

export const Route = createFileRoute("/_authenticated/settings/profile")({
	component: ProfileFeature,
});
