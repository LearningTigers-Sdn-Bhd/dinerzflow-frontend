import { createFileRoute, Link, Outlet } from "@tanstack/react-router";
import { Main } from "@/components/layout/main";

export const Route = createFileRoute("/api-docs")({
	head: () => ({
		meta: [
			{
				name: "robots",
				content: "noindex, nofollow",
			},
		],
	}),
	component: RouteComponent,
});

function RouteComponent() {
	return (
		<div className="min-h-screen flex flex-col bg-background">
			<header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
				<div className="container mx-auto px-4 h-14 flex items-center justify-between">
					<div className="flex items-center gap-2">
						<Link
							to="/"
							className="font-bold text-xl tracking-tight text-primary"
						>
							DinerzFlow
						</Link>
						<span className="text-muted-foreground">|</span>
						<span className="font-medium">API Documentation</span>
					</div>
				</div>
			</header>
			<Main className="flex-1 py-8">
				<Outlet />
			</Main>
			<footer className="border-t py-6 md:py-0">
				<div className="container mx-auto px-4 flex flex-col items-center justify-between gap-4 md:h-14 md:flex-row">
					<p className="text-center text-sm leading-loose text-muted-foreground md:text-left">
						Built by{" "}
						<a
							href="https://jesseltonpixel.com"
							target="_blank"
							rel="noreferrer"
							className="font-medium underline underline-offset-4"
						>
							Jesselton Pixel
						</a>
						.
					</p>
				</div>
			</footer>
		</div>
	);
}
