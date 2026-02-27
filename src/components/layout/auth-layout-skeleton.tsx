import { Skeleton } from "@/components/ui/skeleton";

export function AuthLayoutSkeleton() {
	return (
		<div className="flex min-h-svh bg-muted/50">
			{/* Sidebar */}
			<div className="hidden w-[--sidebar-width] flex-col border-r bg-sidebar p-4 md:flex">
				<div className="flex items-center gap-2 py-2">
					<Skeleton className="size-8 rounded-md" />
					<Skeleton className="h-4 w-24" />
				</div>
				<div className="mt-6 flex flex-col gap-1">
					<Skeleton className="h-8 w-full rounded-md" />
					<Skeleton className="h-8 w-full rounded-md" />
					<Skeleton className="h-8 w-full rounded-md" />
					<Skeleton className="h-8 w-full rounded-md" />
					<Skeleton className="h-8 w-full rounded-md" />
				</div>
			</div>

			{/* Main content area */}
			<div className="flex flex-1 flex-col">
				{/* Header */}
				<header className="flex h-14 shrink-0 items-center border-b bg-background/95 px-4">
					<Skeleton className="h-4 w-48" />
				</header>

				{/* Page content */}
				<div className="flex flex-1 flex-col gap-4 p-4 pt-4">
					<div className="mx-auto w-full max-w-7xl space-y-6 px-4 py-6">
						<div className="flex items-center justify-between">
							<Skeleton className="h-7 w-40" />
							<Skeleton className="h-9 w-28" />
						</div>
						<div className="space-y-3">
							<Skeleton className="h-10 w-full" />
							<Skeleton className="h-14 w-full rounded-md" />
							<Skeleton className="h-14 w-full rounded-md" />
							<Skeleton className="h-14 w-full rounded-md" />
							<Skeleton className="h-14 w-full rounded-md" />
							<Skeleton className="h-14 w-full rounded-md" />
							<Skeleton className="h-14 w-full rounded-md" />
						</div>
					</div>
				</div>
			</div>
		</div>
	);
}
