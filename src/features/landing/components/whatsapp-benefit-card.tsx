import type { LucideIcon } from "lucide-react";
import { ChevronDown } from "lucide-react";
import {
	Collapsible,
	CollapsibleContent,
	CollapsibleTrigger,
} from "@/components/ui/collapsible";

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
		<>
			<div
				className={`hidden h-full rounded-2xl border border-emerald-300/20 bg-white/5 p-6 text-white shadow-[0_15px_40px_rgba(0,0,0,0.18)] backdrop-blur-sm md:flex md:flex-col md:justify-between ${className ?? ""}`}
			>
				<div className="flex flex-col gap-6">
					<Icon className="h-8 w-8 text-emerald-300" strokeWidth={1.8} />
					<h3 className="h-16 pb-3 font-black text-emerald-300 text-xl uppercase tracking-tight">
						{title}
					</h3>
				</div>

				<ul className="space-y-2 text-sm text-stone-200 leading-relaxed">
					{points.map((point) => (
						<li key={point} className="flex items-start gap-2.5">
							<span className="mt-2 h-1.5 w-1.5 rounded-full bg-emerald-400" />
							<span className="text-justify">{point}</span>
						</li>
					))}
				</ul>
			</div>

			<Collapsible className="group/benefit md:hidden">
				<div
					className={`rounded-xl border border-emerald-300/20 bg-white/5 text-white shadow-[0_12px_30px_rgba(0,0,0,0.16)] ${className ?? ""}`}
				>
					<CollapsibleTrigger className="flex w-full items-center justify-between gap-3 px-4 py-4 text-left">
						<div className="flex items-center gap-3">
							<div className="rounded-lg border border-emerald-300/25 bg-emerald-500/15 p-2 text-emerald-300">
								<Icon className="h-5 w-5" strokeWidth={1.8} />
							</div>
							<p className="font-black text-sm text-white uppercase tracking-tight">
								{title}
							</p>
						</div>
						<ChevronDown className="h-4 w-4 text-emerald-300 transition-transform duration-200 group-data-open/benefit:rotate-180" />
					</CollapsibleTrigger>

					<CollapsibleContent className="px-4 pb-4">
						<ul className="space-y-2 text-sm text-stone-200 leading-relaxed">
							{points.map((point) => (
								<li key={point} className="flex items-start gap-2.5">
									<span className="mt-2 h-1.5 w-1.5 rounded-full bg-emerald-400" />
									<span className="text-justify">{point}</span>
								</li>
							))}
						</ul>
					</CollapsibleContent>
				</div>
			</Collapsible>
		</>
	);
}
