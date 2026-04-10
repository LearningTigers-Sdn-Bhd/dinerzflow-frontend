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
		<div className="group relative flex flex-col items-center rounded-none border border-slate-100 bg-white p-8 transition-all duration-500 hover:border-rose-200 hover:shadow-xl">
			{/* Icon: Centered, no border, no bg */}
			<div className="mb-8 transition-transform duration-500 group-hover:scale-110">
				<Icon className="h-16 w-16 text-rose-600" strokeWidth={1.5} />
			</div>

			{/* Title: Centered, increased size, uppercase, font-900 */}
			<h3 className="mb-6 text-center font-black text-2xl text-slate-900 uppercase leading-none tracking-tighter">
				{title}
			</h3>

			{/* Description: Justified */}
			<p className="text-justify font-medium text-slate-600 leading-relaxed">
				{description}
			</p>

			{/* Bottom Decorative Line */}
			<div className="absolute bottom-0 left-0 h-1 w-0 bg-rose-600 transition-all duration-500 group-hover:w-full" />
		</div>
	);
}
