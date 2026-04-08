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

				{/* Content Wrapper */}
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

						{/* New: Features List */}
						{features && (
							<ul className="space-y-3 mb-8">
								{features.map((feature) => (
									<li key={feature} className="flex items-center gap-3">
										<div
											className={`flex h-5 w-5 items-center justify-center rounded-full flex-shrink-0 ${v.featureIcon}`}
										>
											<Check className="h-3 w-3" strokeWidth={3} />
										</div>
										<span className="text-sm font-bold tracking-tight">
											{feature}
										</span>
									</li>
								))}
							</ul>
						)}

						{/* New: Summary Box */}
						{summary && (
							<div
								className={`mb-8 border-l-4 py-1 pl-4 italic font-bold text-sm sm:text-base leading-relaxed ${v.summary}`}
							>
								"{summary}"
							</div>
						)}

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
