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
		<div className="relative h-full overflow-hidden rounded-xl bg-linear-to-br from-rose-500 via-rose-600 to-rose-700 shadow-xl shadow-rose-500/20 transition-all">
			{/* Decorative background elements */}
			<div className="absolute top-0 right-0 h-48 w-48 -translate-y-12 translate-x-12 rounded-full bg-white/10 blur-3xl" />
			<div className="absolute -bottom-8 -left-8 h-32 w-32 rounded-full bg-rose-400/20 blur-2xl" />

			<div className="relative flex h-full flex-col items-start gap-4 py-3 px-5 sm:flex-row sm:items-center sm:gap-5 sm:p-5">
				{/* Avatar/Icon Section with Glassmorphism */}
				<div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-white/15 text-white shadow-inner ring-1 ring-white/30 backdrop-blur-sm">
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
						<h1 className="text-xl font-black tracking-tight text-white">
							Welcome back, {name ?? "User"}
						</h1>
						<span className="inline-flex items-center rounded-full border border-white/20 bg-white/10 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-widest text-white backdrop-blur-md transition-colors hover:bg-white/20">
							{normalizeRole(role)}
						</span>
					</div>

					{/* Improved Text Layout */}
					<div className="flex flex-col gap-0.5 text-rose-50/90">
						<div className="flex items-center gap-2">
							<p className="text-sm font-bold tracking-tight text-white">
								{email ?? "Manage your platform"}
							</p>
							<span className="h-1 w-1 rounded-full bg-rose-300/60" />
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
