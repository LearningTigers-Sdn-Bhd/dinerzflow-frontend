import { Toaster } from "@/components/ui/sonner";
import { useMediaQuery } from "@/hooks/use-media-query";

export function AppToaster() {
	const { isBelowTablet } = useMediaQuery();
	return <Toaster position={isBelowTablet ? "top-center" : "bottom-right"} />;
}
