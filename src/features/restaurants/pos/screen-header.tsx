import { Maximize } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { enterFullscreen, useFullscreen } from "./use-fullscreen";

/** Top bar of the screens that customers look at. */
export function ScreenHeader({
	name,
	children,
}: {
	name: string;
	children?: ReactNode;
}) {
	const fullscreen = useFullscreen();
	return (
		<header className="flex h-16 shrink-0 items-center gap-2 border-b px-6">
			<p className="mr-auto font-bold text-xl">{name}</p>
			{children}
			{fullscreen.isSupported && !fullscreen.isOn && (
				<Button variant="outline" className="h-11" onClick={enterFullscreen}>
					<Maximize /> Full screen
				</Button>
			)}
		</header>
	);
}
