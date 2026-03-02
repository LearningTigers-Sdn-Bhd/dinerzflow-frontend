import type { LucideIcon } from "lucide-react";

interface IndustryCardProps {
	title: string;
	description: string;
	icon: LucideIcon;
}

export function IndustryCard({
	title,
	description,
	icon: Icon,
}: IndustryCardProps) {
	return (
		<div className="group relative bg-white p-8 border border-slate-100 transition-all duration-500 hover:border-rose-200 hover:shadow-xl rounded-none flex flex-col items-center">
			{/* Icon: Centered, no border, no bg */}
			<div className="mb-8 transition-transform duration-500 group-hover:scale-110">
				<Icon className="h-16 w-16 text-rose-600" strokeWidth={1.5} />
			</div>

			{/* Title: Centered, increased size, uppercase, font-900 */}
			<h3 className="text-2xl font-black uppercase tracking-tighter text-slate-900 text-center mb-6 leading-none">
				{title}
			</h3>

			{/* Description: Justified */}
			<p className="text-slate-600 leading-relaxed text-justify font-medium">
				{description}
			</p>

			{/* Bottom Decorative Line */}
			<div className="absolute bottom-0 left-0 h-1 w-0 bg-rose-600 transition-all duration-500 group-hover:w-full" />
		</div>
	);
}
