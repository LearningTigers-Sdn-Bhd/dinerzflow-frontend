import { Link } from "@tanstack/react-router";

export function NotFound() {
	return (
		<div className="flex min-h-svh flex-col items-center justify-center gap-4 text-center">
			<p className="font-medium text-muted-foreground text-sm uppercase tracking-widest">
				404
			</p>
			<h1 className="font-bold text-3xl tracking-tight">Page not found</h1>
			<p className="max-w-sm text-muted-foreground text-sm">
				The page you're looking for doesn't exist or has been moved.
			</p>
			<Link
				to="/dashboard"
				className="mt-2 rounded-md border px-4 py-2 text-sm transition-colors hover:bg-muted"
			>
				Back to Dashboard
			</Link>
		</div>
	);
}
