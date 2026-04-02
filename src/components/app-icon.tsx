import { useEffect, useState } from "react";
import { useTheme } from "@/components/provider/theme-provider";
import { cn } from "@/lib/utils";

interface AppIconProps extends React.ImgHTMLAttributes<HTMLImageElement> {
	forceTheme?: "light" | "dark";
}

export function AppIcon({ className, forceTheme, ...props }: AppIconProps) {
	const { resolvedTheme } = useTheme();
	const [mounted, setMounted] = useState(false);

	useEffect(() => {
		setMounted(true);
	}, []);

	const activeTheme = forceTheme || (mounted ? resolvedTheme : "light");

	const src =
		activeTheme === "dark"
			? "/assets/dark-no-bg-icon.png"
			: "/assets/white-no-bg-icon.png";

	return (
		<img
			src={src}
			alt="DinerzFlow Icon"
			className={cn("h-24 w-24 object-contain", className)}
			{...props}
		/>
	);
}
