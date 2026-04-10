import { Link, type LinkProps } from "@tanstack/react-router";
import type { LucideIcon } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface QuickButtonProps {
	icon: LucideIcon;
	title: string;
	description?: string;
	onClick?: () => void;
	to?: LinkProps["to"];
	params?: LinkProps["params"];
	variant?: "default" | "secondary" | "destructive";
	className?: string;
}

export function QuickButton({
	icon: Icon,
	title,
	description,
	onClick,
	to,
	params,
	variant = "default",
	className,
}: QuickButtonProps) {
	const content = (
		<>
			<div
				className={cn(
					"mr-3 flex items-center justify-center rounded p-1.5 transition-colors",
					variant === "default" &&
						"bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground",
					variant === "secondary" &&
						"text-muted-foreground group-hover:text-foreground",
					variant === "destructive" && "text-destructive",
				)}
			>
				<Icon className="h-4 w-4" />
			</div>
			<div className="flex flex-col items-start text-left">
				<span
					className={cn(
						"font-bold text-sm",
						variant === "destructive" && "text-destructive",
					)}
				>
					{title}
				</span>
				{description && (
					<span
						className={cn(
							"line-clamp-1 text-[10px] text-muted-foreground",
							variant === "destructive" && "text-destructive/80",
						)}
					>
						{description}
					</span>
				)}
			</div>
		</>
	);

	const buttonClasses = cn(
		buttonVariants({ variant: "outline" }),
		"group h-12 w-full justify-start border-dashed transition-colors",
		variant === "default" && "hover:border-primary hover:bg-primary/5",
		variant === "secondary" &&
			"hover:border-muted-foreground/30 hover:bg-muted/50",
		variant === "destructive" &&
			"border-destructive/20 bg-destructive/5 hover:border-destructive hover:bg-destructive/10",
		className,
	);

	if (to) {
		return (
			<Link to={to} params={params} className={buttonClasses}>
				{content}
			</Link>
		);
	}

	return (
		<button type="button" onClick={onClick} className={buttonClasses}>
			{content}
		</button>
	);
}
