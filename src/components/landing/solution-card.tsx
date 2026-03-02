import { Image } from "@unpic/react";
import { ArrowRight, type LucideIcon } from "lucide-react";

interface SolutionCardProps {
	title: string;
	description: string;
	icon: LucideIcon;
	variant?: "rose" | "orange" | "dark" | "white";
	className?: string;
	metric?: string;
	image?: string;
	actionLabel?: string;
}

export function SolutionCard({
	title,
	description,
	icon: Icon,
	variant = "white",
	className = "",
	metric,
	image,
	actionLabel,
}: SolutionCardProps) {
	const variants = {
		rose: {
			card: "bg-rose-600 text-white",
			iconBg: "bg-white/20 backdrop-blur-md text-white",
			description: "text-rose-100",
			title: "text-white",
			largeIcon: "text-white opacity-10",
			shadow:
				"shadow-[0_8px_30px_rgb(225,29,72,0.12)] hover:shadow-[0_30px_60px_-15px_rgba(225,29,72,0.3)]",
		},
		orange: {
			card: "bg-orange-100 text-slate-900 border border-orange-200/50",
			iconBg: "bg-orange-200/50 text-orange-600",
			description: "text-slate-700",
			title: "text-slate-900",
			largeIcon: "text-orange-600 opacity-[0.05]",
			shadow:
				"shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_30px_60px_-15px_rgba(0,0,0,0.08)]",
		},
		dark: {
			card: "bg-slate-900 text-white",
			iconBg: "bg-slate-800 text-emerald-400",
			description: "text-slate-400",
			title: "text-white",
			largeIcon: "text-white opacity-10",
			shadow:
				"shadow-[0_20px_50px_rgba(0,0,0,0.3)] hover:shadow-[0_40px_80px_rgba(0,0,0,0.5)]",
		},
		white: {
			card: "bg-white text-slate-900 border border-slate-200/60",
			iconBg: "bg-slate-50 text-rose-600",
			description: "text-slate-600",
			title: "text-slate-900",
			largeIcon: "text-slate-900 opacity-[0.03]",
			shadow:
				"shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_30px_60px_-15px_rgba(0,0,0,0.08)]",
		},
	};

	const v = variants[variant];

	return (
		<div
			className={`group relative overflow-hidden rounded-3xl p-8 sm:p-10 transition-all duration-700 ease-[cubic-bezier(0.25,1,0.5,1)] hover:-translate-y-1.5 ${v.card} ${v.shadow} ${className}`}
		>
			{/* Large Decorative Icon Background */}
			<div
				className={`absolute -right-12 -bottom-12 transition-transform duration-700 group-hover:scale-110 group-hover:rotate-12 z-0 ${v.largeIcon}`}
			>
				<Icon className="w-80 h-80" strokeWidth={1} />
			</div>

			<div className="relative z-10 flex flex-col h-full">
				{/* Top Row: Icon and Optional Metric */}
				<div className="flex justify-between items-start mb-auto">
					<div
						className={`rounded-xl p-4 w-fit transition-transform duration-500 group-hover:scale-110 ${v.iconBg}`}
					>
						<Icon className="w-8 h-8" strokeWidth={2} />
					</div>
					{metric && (
						<span className="font-mono text-xs tracking-widest bg-black/10 px-3 py-1 rounded-full uppercase">
							{metric}
						</span>
					)}
				</div>

				{/* Content Wrapper (Handles horizontal layout for image variant) */}
				<div
					className={`mt-8 flex flex-col ${image ? "md:flex-row md:items-center gap-10" : ""}`}
				>
					<div className="flex-1">
						<h3
							className={`text-2xl sm:text-3xl font-black uppercase tracking-tighter mb-4 leading-tight ${v.title}`}
						>
							{title}
						</h3>
						<p
							className={`text-lg font-medium leading-relaxed mb-6 ${v.description}`}
						>
							{description}
						</p>

						{actionLabel && (
							<button
								type="button"
								className={`inline-flex items-center gap-2 font-bold transition-colors group/btn ${variant === "white" ? "text-rose-600 hover:text-rose-700" : "text-white/80 hover:text-white"}`}
							>
								{actionLabel}
								<ArrowRight className="w-5 h-5 transition-transform group-hover/btn:translate-x-1" />
							</button>
						)}
					</div>

					{image && (
						<div className="flex-1 w-full relative min-h-[200px] md:min-h-[240px] rounded-xl overflow-hidden shadow-inner border border-black/5">
							<Image
								src={image}
								layout="constrained"
								width={800}
								height={600}
								alt={title}
								className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
							/>
						</div>
					)}
				</div>
			</div>
		</div>
	);
}
