import { Image } from "@unpic/react";
import { ArrowRight, Check, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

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
	isFlush?: boolean;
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
	isFlush = false,
}: SolutionCardProps) {
	const variants = {
		rose: {
			card: "bg-rose-600 text-white",
			iconBg: "bg-white/20 text-white",
			description: "text-rose-100",
			title: "text-white",
			largeIcon: "text-white opacity-10",
			featureIcon: "bg-white/10 text-white",
			summary: "text-white/90 border-white/20",
		},
		orange: {
			card: "bg-orange-50 text-slate-900 border border-orange-200/50",
			iconBg: "bg-orange-100 text-orange-600",
			description: "text-slate-700",
			title: "text-slate-900",
			largeIcon: "text-orange-600 opacity-[0.05]",
			featureIcon: "bg-orange-200 text-orange-600",
			summary: "text-orange-800 border-orange-200",
		},
		dark: {
			card: "bg-slate-900 text-white",
			iconBg: "bg-slate-800 text-emerald-400",
			description: "text-slate-400",
			title: "text-white",
			largeIcon: "text-white opacity-10",
			featureIcon: "bg-emerald-500/20 text-emerald-400",
			summary: "text-emerald-400/90 border-slate-800",
		},
		white: {
			card: "bg-white text-slate-900 border border-slate-200",
			iconBg: "bg-slate-50 text-rose-600",
			description: "text-slate-600",
			title: "text-slate-900",
			largeIcon: "text-slate-900 opacity-[0.03]",
			featureIcon: "bg-rose-50 text-rose-600",
			summary: "text-rose-600 border-rose-100",
		},
	};

	const v = variants[variant];

	return (
		<div
			className={cn(
				"group relative flex flex-col border transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl",
				!isFlush && "p-10",
				v.card,
				className,
			)}
		>
			<div
				className={cn(
					"relative z-10 flex h-full flex-col",
					isFlush && "pt-10 pr-10 pl-10 lg:pr-0",
				)}
			>
				<div className="mb-12 flex items-start justify-between lg:pr-10">
					<div className={`p-4 ${v.iconBg}`}>
						<Icon className="h-8 w-8" strokeWidth={1.5} />
					</div>
					{metric && (
						<span className="border-current border-b pb-1 font-bold font-sans text-[10px] text-inherit uppercase tracking-[0.3em] opacity-50">
							{metric}
						</span>
					)}
				</div>

				<div
					className={cn(
						"flex flex-col",
						image && "lg:grid lg:grid-cols-2 lg:items-center lg:gap-16",
						isFlush && "flex-1",
					)}
				>
					<div className={cn("flex-1", isFlush && "lg:pb-10")}>
						<h3
							className={`mb-6 font-medium font-serif text-3xl tracking-tight ${v.title}`}
						>
							{title}
						</h3>
						<p
							className={`mb-8 font-sans text-lg leading-relaxed ${v.description}`}
						>
							{description}
						</p>

						{features && (
							<ul className="mb-10 space-y-4">
								{features.map((feature) => (
									<li key={feature} className="flex items-center gap-4">
										<Check
											className={`h-4 w-4 ${v.featureIcon} rounded-none p-0.5`}
											strokeWidth={3}
										/>
										<span className="font-bold font-sans text-sm uppercase tracking-wider opacity-80">
											{feature}
										</span>
									</li>
								))}
							</ul>
						)}

						{summary && (
							<div
								className={`mb-10 border-l-2 py-2 pl-6 font-serif text-lg italic ${v.summary}`}
							>
								{summary}
							</div>
						)}

						{actionLabel && (
							<button
								type="button"
								className="group/btn flex items-center gap-4 font-bold font-sans text-xs uppercase tracking-[0.2em] transition-all hover:gap-6"
							>
								{actionLabel}
								<ArrowRight className="h-5 w-5" />
							</button>
						)}
					</div>

					{image && (
						<div
							className={cn(
								"relative mt-12 overflow-hidden contrast-125 grayscale-[50%] transition-all duration-700 group-hover:grayscale-0 lg:mt-0",
								!isFlush && "aspect-video lg:aspect-square",
								isFlush &&
									"-mx-10 mt-auto aspect-[4/3] sm:aspect-video lg:mx-0 lg:aspect-auto lg:h-full lg:w-full lg:rounded-tl-3xl",
							)}
						>
							<Image
								src={image}
								layout="fullWidth"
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
