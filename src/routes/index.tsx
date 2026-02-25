import { createFileRoute, Link } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
	component: App,
});

function App() {
	return (
		<div className="flex flex-col items-center justify-center min-h-screen space-y-4">
			<h1 className="text-4xl font-bold">DinerzFlow</h1>
			<p className="text-muted-foreground">
				The best way to manage your restaurant.
			</p>
			<div className="flex space-x-4">
				<Link
					to="/sign-in"
					className="px-4 py-2 border rounded hover:bg-muted transition-colors"
				>
					Sign In
				</Link>
				<Link
					to="/sign-up"
					className="px-4 py-2 border rounded hover:bg-muted transition-colors"
				>
					Sign Up
				</Link>
			</div>
		</div>
	);
}
