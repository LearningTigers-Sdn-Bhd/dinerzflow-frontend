import { Loading03Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { cn } from "@/lib/utils";

function Spinner({
	className,
	icon = Loading03Icon,
	strokeWidth = 2,
	...props
}: Partial<React.ComponentProps<typeof HugeiconsIcon>>) {
	return (
		<HugeiconsIcon
			icon={icon}
			strokeWidth={strokeWidth}
			role="status"
			aria-label="Loading"
			className={cn("size-4 animate-spin", className)}
			{...props}
		/>
	);
}

export { Spinner };
