import { Image } from "@unpic/react";
import { ArrowRight, Check, type LucideIcon } from "lucide-react";

interface SolutionCardProps {
	title: string;
	description: string;
	icon: LucideIcon;
	variant?: "rose" | "orange" | "dark" | "white";
	className?: string;
	metric?: string;
	image?: string;
	actionLabel?: string;
	features?: string[];
	summary?: string;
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
	features,
	summary,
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
			featureIcon: "bg-white/10 text-white",
			summary: "text-white/90 border-rose-500/30",
		},
		orange: {
			card: "bg-orange-100 text-slate-900 border border-orange-200/50",
			iconBg: "bg-orange-200/50 text-orange-600",
			description: "text-slate-700",
			title: "text-slate-900",
			largeIcon: "text-orange-600 opacity-[0.05]",
			shadow:
				"shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_30px_60px_-15px_rgba(0,0,0,0.08)]",
			featureIcon: "bg-orange-200 text-orange-600",
			summary: "text-orange-800 border-orange-200",
		},
		dark: {
			card: "bg-slate-900 text-white",
			iconBg: "bg-slate-800 text-emerald-400",
			description: "text-slate-400",
			title: "text-white",
			largeIcon: "text-white opacity-10",
			shadow:
				"shadow-[0_20px_50px_rgba(0,0,0,0.3)] hover:shadow-[0_40px_80px_rgba(0,0,0,0.5)]",
			featureIcon: "bg-emerald-500/20 text-emerald-400",
			summary: "text-emerald-400/90 border-slate-800",
		},
		white: {
			card: "bg-white text-slate-900 border border-slate-200/60",
			iconBg: "bg-slate-50 text-rose-600",
			description: "text-slate-600",
			title: "text-slate-900",
			largeIcon: "text-slate-900 opacity-[0.03]",
			shadow:
				"shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_30px_60px_-15px_rgba(0,0,0,0.08)]",
			featureIcon: "bg-rose-50 text-rose-600",
			summary: "text-rose-600 border-rose-100",
		},
	};

	const v = variants[variant];

	return (
		<div
			className={`group relative overflow-hidden rounded-3xl p-8 transition-all duration-700 ease-[cubic-bezier(0.25,1,0.5,1)] hover:-translate-y-1.5 sm:p-10 ${v.card} ${v.shadow} ${className}`}
		>
			{/* Large Decorative Icon Background */}
			<div
				className={`absolute -right-12 -bottom-12 z-0 transition-transform duration-700 group-hover:rotate-12 group-hover:scale-110 ${v.largeIcon}`}
			>
				<Icon className="h-80 w-80" strokeWidth={1} />
			</div>

			<div className="relative z-10 flex h-full flex-col">
				{/* Top Row: Icon and Optional Metric */}
				<div className="mb-auto flex items-start justify-between">
					<div
						className={`w-fit rounded-xl p-4 transition-transform duration-500 group-hover:scale-110 ${v.iconBg}`}
					>
						<Icon className="h-8 w-8" strokeWidth={2} />
					</div>
					{metric && (
						<span className="rounded-full bg-black/10 px-3 py-1 font-mono text-xs uppercase tracking-widest">
							{metric}
						</span>
					)}
				</div>

				{/* Content Wrapper */}
				<div
					className={`mt-8 flex flex-col ${image ? "gap-10 md:flex-row md:items-center" : ""}`}
				>
					<div className="flex-1">
						<h3
							className={`mb-4 font-black text-2xl uppercase leading-tight tracking-tighter sm:text-3xl ${v.title}`}
						>
							{title}
						</h3>
						<p
							className={`mb-6 font-medium text-lg leading-relaxed ${v.description}`}
						>
							{description}
						</p>

						{/* New: Features List */}
						{features && (
							<ul className="mb-8 space-y-3">
								{features.map((feature) => (
									<li key={feature} className="flex items-center gap-3">
										<div
											className={`flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full ${v.featureIcon}`}
										>
											<Check className="h-3 w-3" strokeWidth={3} />
										</div>
										<span className="font-bold text-sm tracking-tight">
											{feature}
										</span>
									</li>
								))}
							</ul>
						)}

						{/* New: Summary Box */}
						{summary && (
							<div
								className={`mb-8 border-l-4 py-1 pl-4 font-bold text-sm italic leading-relaxed sm:text-base ${v.summary}`}
							>
								"{summary}"
							</div>
						)}

						{actionLabel && (
							<button
								type="button"
								className={`group/btn inline-flex items-center gap-2 font-bold transition-colors ${variant === "white" ? "text-rose-600 hover:text-rose-700" : "text-white/80 hover:text-white"}`}
							>
								{actionLabel}
								<ArrowRight className="h-5 w-5 transition-transform group-hover/btn:translate-x-1" />
							</button>
						)}
					</div>

					{image && (
						<div className="relative min-h-[200px] w-full flex-1 overflow-hidden rounded-xl border border-black/5 shadow-inner md:min-h-[240px]">
							<Image
								src={image}
								layout="constrained"
								width={800}
								height={600}
								alt={title}
								className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
							/>
						</div>
					)}
				</div>
			</div>
		</div>
	);
}
