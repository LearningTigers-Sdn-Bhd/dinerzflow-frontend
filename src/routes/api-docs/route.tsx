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
		<div className="flex min-h-screen flex-col bg-background">
			<header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
				<div className="container mx-auto flex h-14 items-center justify-between px-4">
					<div className="flex items-center gap-2">
						<Link
							to="/"
							className="font-bold text-primary text-xl tracking-tight"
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
				<div className="container mx-auto flex flex-col items-center justify-between gap-4 px-4 md:h-14 md:flex-row">
					<p className="text-center text-muted-foreground text-sm leading-loose md:text-left">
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
