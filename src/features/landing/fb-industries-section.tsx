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
			className="relative overflow-hidden bg-white py-24 sm:py-32"
		>
			<div className="mx-auto max-w-7xl px-6 lg:px-8">
				<div className="mx-auto mb-16 max-w-2xl text-center">
					<FadeIn
						direction="none"
						distance={0}
						className="block font-semibold text-base text-rose-600 uppercase leading-7 tracking-widest"
					>
						Industries We Serve
					</FadeIn>
					<FadeIn
						direction="up"
						delay={0.1}
						className="mt-2 block font-black text-4xl text-slate-900 uppercase leading-tight tracking-tighter sm:text-5xl"
					>
						Customized for Your Flow
					</FadeIn>
					<FadeIn
						direction="up"
						delay={0.2}
						className="mt-6 font-medium text-lg text-slate-600 leading-8"
					>
						Whether you run a quick service window or a white-tablecloth
						establishment, we adapt to you.
					</FadeIn>
				</div>

				<StaggeredList
					stagger={0.1}
					className="mx-auto grid max-w-2xl grid-cols-1 gap-px border border-slate-200 bg-slate-200 shadow-xl sm:grid-cols-2 lg:max-w-none lg:grid-cols-4"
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
