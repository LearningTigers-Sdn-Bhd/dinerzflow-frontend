import type { LucideIcon } from "lucide-react";

interface ProblemCardProps {
	title: string;
	description: string;
	icon: LucideIcon;
	iconClassName?: string;
	offset?: boolean;
	index: number;
}

export function ProblemCard({
	title,
	description,
	icon: Icon,
	iconClassName = "text-rose-600",
	offset = false,
	index,
}: ProblemCardProps) {
	// Fallback text color extraction
	const textColor = iconClassName.includes("text-")
		? iconClassName
		: "text-rose-600";

	return (
		<div
			className={`group relative flex flex-col justify-between overflow-hidden rounded-[2rem] bg-white p-6 sm:p-8 border border-slate-100/80 shadow-[0_8px_30px_rgb(0,0,0,0.04)] transition-all duration-700 ease-[cubic-bezier(0.25,1,0.5,1)] hover:-translate-y-1.5 hover:shadow-[0_30px_60px_-15px_rgba(0,0,0,0.08),0_0_20px_rgba(0,0,0,0.03)] hover:border-slate-200/60 ${
				offset ? "lg:ml-12 lg:-mr-12" : ""
			}`}
		>
			{/* Icon Background Layer on the Right Corner */}
			<div
				className={`absolute -right-8 -top-8 z-0 opacity-[0.03] transition-transform duration-700 group-hover:scale-110 group-hover:rotate-12 group-hover:opacity-[0.06] ${textColor}`}
			>
				<Icon className="h-64 w-64" strokeWidth={1.5} />
			</div>

			{/* Foreground Layout Column */}
			<div className="relative z-10 flex h-full flex-col">
				{/* Top Section: Index & Tiny Divider */}
				<div className="mb-6 flex flex-col items-start gap-3">
					<span className="text-5xl font-black tracking-tighter text-slate-100 transition-colors duration-500 group-hover:text-slate-200">
						{String(index).padStart(2, "0")}
					</span>
					{/* Tiny divider with 70% opacity, inherits color from textColor wrapper */}
					<div className={textColor}>
						<div className="h-1 w-10 rounded-full bg-current opacity-70" />
					</div>
				</div>

				{/* Middle Section: Title */}
				<h3
					className={`mb-4 text-xl sm:text-2xl font-black uppercase leading-tight tracking-tighter ${textColor}`}
				>
					{title}
				</h3>

				{/* Bottom Section: Description with Quote Overlay */}
				<div className="relative mt-auto pt-2 pb-2 pl-6 pr-6">
					<span className="absolute left-0 -top-6 text-6xl font-serif italic font-bold text-slate-200 select-none leading-none">
						“
					</span>
					<p className="relative z-10 text-base sm:text-lg font-medium leading-relaxed text-slate-600">
						{description}
					</p>
					<span className="absolute right-0 -bottom-8 text-6xl font-serif italic font-bold text-slate-200 select-none leading-none">
						”
					</span>
				</div>
			</div>
		</div>
	);
}
