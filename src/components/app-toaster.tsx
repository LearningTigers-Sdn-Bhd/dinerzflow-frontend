import { useLocation } from "@tanstack/react-router";
import { Toaster } from "@/components/ui/sonner";
import { useMediaQuery } from "@/hooks/use-media-query";

export function AppToaster() {
	const { isBelowTablet } = useMediaQuery();
	// The till has its Pay button at the bottom right.
	const isTill = useLocation({
		select: (location) => location.pathname.startsWith("/pos"),
	});
	return (
		<Toaster
			position={isBelowTablet || isTill ? "top-center" : "bottom-right"}
		/>
	);
}
