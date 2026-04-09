import { Image } from "@/components/image-handler";
import { getInitials } from "@/lib/utils";

type DashboardGreetingProps = {
	name?: string;
	email?: string;
	role?: string;
	imageToken?: string;
};

function normalizeRole(role?: string) {
	if (!role) return "User";
	return role
		.split("_")
		.map((segment) => segment.charAt(0).toUpperCase() + segment.slice(1))
		.join(" ");
}

export function DashboardGreeting({
	name,
	email,
	role,
	imageToken,
}: DashboardGreetingProps) {
	const initials = name ? getInitials(name) : "U";

	return (
		<div className="from-primary via-primary to-primary/80 shadow-primary/20 relative h-full overflow-hidden rounded-xl bg-linear-to-br shadow-xl transition-all">
			{/* Decorative background elements */}
			<div className="bg-primary-foreground/10 absolute top-0 right-0 h-48 w-48 -translate-y-12 translate-x-12 rounded-full blur-3xl" />
			<div className="bg-primary-foreground/20 absolute -bottom-8 -left-8 h-32 w-32 rounded-full blur-2xl" />

			<div className="relative flex h-full flex-col items-start gap-4 py-3 px-5 sm:flex-row sm:items-center sm:gap-5 sm:p-5">
				{/* Avatar/Icon Section with Glassmorphism */}
				<div className="bg-primary-foreground/15 text-primary-foreground ring-primary-foreground/30 flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full shadow-inner ring-1 backdrop-blur-sm">
					{imageToken ? (
						<Image
							src={imageToken}
							width={48}
							height={48}
							alt={name ?? "User"}
							className="h-full w-full object-cover"
						/>
					) : (
						<span className="text-sm font-black tracking-tighter">
							{initials}
						</span>
					)}
				</div>

				<div className="flex-1 space-y-1">
					<div className="flex flex-wrap items-center gap-2.5">
						<h1 className="text-primary-foreground text-xl font-black tracking-tight">
							Welcome back, {name ?? "User"}
						</h1>
						<span className="text-primary-foreground border-primary-foreground/20 bg-primary-foreground/10 hover:bg-primary-foreground/20 inline-flex items-center rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-widest backdrop-blur-md transition-colors">
							{normalizeRole(role)}
						</span>
					</div>

					{/* Improved Text Layout */}
					<div className="text-primary-foreground/90 flex flex-col gap-0.5">
						<div className="flex items-center gap-2">
							<p className="text-primary-foreground text-sm font-bold tracking-tight">
								{email ?? "Manage your platform"}
							</p>
							<span className="bg-primary-foreground/50 h-1 w-1 rounded-full" />
							<p className="text-xs font-medium uppercase tracking-wider opacity-80">
								Account Center
							</p>
						</div>
						<p className="max-w-lg text-xs font-medium leading-normal opacity-90">
							Your platform command center is ready. Monitor operations and
							settings.
						</p>
					</div>
				</div>
			</div>
		</div>
	);
}
