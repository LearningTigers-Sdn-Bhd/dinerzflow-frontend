import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface HeadingProps {
	title: string;
	description?: string;
	icon?: LucideIcon;
	badge?: ReactNode;
	children?: ReactNode;
	actionsClassName?: string;
}

export function Heading({
	title,
	description,
	icon: Icon,
	badge,
	children,
	actionsClassName,
}: HeadingProps) {
	return (
		<div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
			<div className="w-full">
				<div className="space-y-2 md:hidden">
					<div className="flex items-center gap-3">
						{Icon && (
							<div className="flex items-center justify-center">
								<Icon className="size-5 text-primary" />
							</div>
						)}
						<h1 className="text-2xl font-bold tracking-tight">{title}</h1>
					</div>
					{badge && (
						<div className="flex flex-wrap items-center gap-2">{badge}</div>
					)}
					{description && (
						<p className="text-sm text-muted-foreground">{description}</p>
					)}
				</div>

				<div className="hidden md:flex md:items-center md:gap-4">
					{Icon && (
						<div className="flex size-12 items-center justify-center rounded-xl border border-border bg-card">
							<Icon className="size-6 text-primary" />
						</div>
					)}
					<div className="grid gap-1">
						<div className="flex flex-wrap items-center gap-2">
							<h1 className="text-2xl font-bold tracking-tight">{title}</h1>
							{badge}
						</div>
						{description && (
							<p className="text-sm text-muted-foreground">{description}</p>
						)}
					</div>
				</div>
			</div>
			{children && (
				<div
					className={cn(
						"flex w-full flex-col gap-2 md:w-auto md:flex-row md:items-center",
						"[&>*]:w-full md:[&>*]:w-auto",
						actionsClassName,
					)}
				>
					{children}
				</div>
			)}
		</div>
	);
}
