import { Coffee, Pizza, Utensils, UtensilsCrossed } from "lucide-react";
import { FadeIn, StaggeredItem, StaggeredList } from "@/components/motion";
import { IndustryCard } from "./components/industry-card";

export function FbIndustriesSection() {
	const industries = [
		{
			title: "Fine Dining",
			description:
				"Course management, allergy alerts, and VIP guest preferences available at a glance for flawless execution in high-end establishments.",
			icon: Utensils,
		},
		{
			title: "Cafes & Bakeries",
			description:
				"High-volume order throughput, integrated loyalty programs, and rapid barista-to-register syncing for the morning rush.",
			icon: Coffee,
		},
		{
			title: "Fast Casual",
			description:
				"Seamless integration with kitchen display systems (KDS) and self-ordering kiosks for maximum operational efficiency.",
			icon: Pizza,
		},
		{
			title: "Food Trucks",
			description:
				"Cloud-based inventory tracking, mobile-friendly interface, and robust offline support when cellular coverage is spotty.",
			icon: UtensilsCrossed,
		},
	];

	return (
		<section
			id="industries"
			className="py-24 bg-white sm:py-32 relative overflow-hidden"
		>
			<div className="mx-auto max-w-7xl px-6 lg:px-8">
				<div className="mx-auto max-w-2xl text-center mb-16">
					<FadeIn
						direction="none"
						distance={0}
						className="text-base font-semibold leading-7 text-rose-600 uppercase tracking-widest block"
					>
						Industries We Serve
					</FadeIn>
					<FadeIn
						direction="up"
						delay={0.1}
						className="mt-2 text-4xl font-black tracking-tighter text-slate-900 sm:text-5xl uppercase leading-tight block"
					>
						Customized for Your Flow
					</FadeIn>
					<FadeIn
						direction="up"
						delay={0.2}
						className="mt-6 text-lg leading-8 text-slate-600 font-medium"
					>
						Whether you run a quick service window or a white-tablecloth
						establishment, we adapt to you.
					</FadeIn>
				</div>

				<StaggeredList
					stagger={0.1}
					className="mx-auto grid max-w-2xl grid-cols-1 gap-px bg-slate-200 sm:grid-cols-2 lg:max-w-none lg:grid-cols-4 shadow-xl border border-slate-200"
				>
					{industries.map((industry) => (
						<StaggeredItem
							key={industry.title}
							direction="up"
							className="h-full"
						>
							<IndustryCard
								title={industry.title}
								description={industry.description}
								icon={industry.icon}
							/>
						</StaggeredItem>
					))}
				</StaggeredList>
			</div>
		</section>
	);
}
