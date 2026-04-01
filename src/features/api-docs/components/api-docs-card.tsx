import { Link } from "@tanstack/react-router";
import { Info } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import {
	Card,
	CardDescription,
	CardFooter,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface ApiDocsCardProps {
	title: string;
	description: string;
	to: string;
	params?: Record<string, string>;
	icon?: React.ElementType;
}

export function ApiDocsCard({
	title,
	description,
	to,
	params,
	icon: Icon,
}: ApiDocsCardProps) {
	return (
		<Card className="h-full flex flex-col justify-between">
			<CardHeader>
				<div className="flex items-center justify-between gap-2">
					<div className="flex items-center gap-2">
						{Icon && <Icon className="size-5 text-primary" />}
						<CardTitle className="line-clamp-1">{title}</CardTitle>
					</div>
				</div>
				<CardDescription className="line-clamp-2 min-h-[2.5rem]">
					{description}
				</CardDescription>
			</CardHeader>
			<CardFooter>
				<Link
					to={to}
					params={params}
					className={cn(
						buttonVariants({ variant: "outline", size: "sm" }),
						"w-full gap-2",
					)}
				>
					<Info className="w-4 h-4" />
					View Documentation
				</Link>
			</CardFooter>
		</Card>
	);
}
