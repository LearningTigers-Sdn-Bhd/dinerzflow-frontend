import type { LucideIcon } from "lucide-react";

interface WhatsappBenefitCardProps {
	title: string;
	points: string[];
	icon: LucideIcon;
	className?: string;
}

export function WhatsappBenefitCard({
	title,
	points,
	icon: Icon,
	className,
}: WhatsappBenefitCardProps) {
	return (
		<div
			className={`group relative flex flex-col border border-emerald-900/30 bg-emerald-950/20 p-8 transition-all duration-300 hover:border-emerald-400 ${className ?? ""}`}
		>
			<div className="mb-8">
				<Icon
					className="h-10 w-10 text-emerald-500/50 transition-colors group-hover:text-emerald-400"
					strokeWidth={1.5}
				/>
			</div>

			<h3 className="mb-6 font-medium font-serif text-emerald-50 text-xl tracking-tight">
				{title}
			</h3>

			<ul className="space-y-4">
				{points.map((point) => (
					<li key={point} className="flex items-start gap-4">
						<div className="mt-2.5 h-[1px] w-3 bg-emerald-500/40" />
						<span className="font-sans text-emerald-100/70 text-sm leading-relaxed transition-colors group-hover:text-emerald-50">
							{point}
						</span>
					</li>
				))}
			</ul>
		</div>
	);
}
