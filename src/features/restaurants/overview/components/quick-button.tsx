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
					"p-1.5 rounded mr-3 transition-colors flex items-center justify-center",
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
						"text-sm font-bold",
						variant === "destructive" && "text-destructive",
					)}
				>
					{title}
				</span>
				{description && (
					<span
						className={cn(
							"text-[10px] text-muted-foreground line-clamp-1",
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
		"justify-start h-12 border-dashed group w-full transition-colors",
		variant === "default" && "hover:border-primary hover:bg-primary/5",
		variant === "secondary" &&
			"hover:border-muted-foreground/30 hover:bg-muted/50",
		variant === "destructive" &&
			"bg-destructive/5 border-destructive/20 hover:border-destructive hover:bg-destructive/10",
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
