import { Link } from "@tanstack/react-router";
import {
	ArrowRight,
	Building2,
	MessageSquareText,
	SlidersHorizontal,
} from "lucide-react";
import { FadeIn } from "@/components/motion/fade-in";
import { Interactive } from "@/components/motion/interactive";
import {
	StaggeredItem,
	StaggeredList,
} from "@/components/motion/staggered-list";

const pricingDrivers = [
	{
		title: "Outlets",
		description: "From one neighborhood cafe to multiple branches.",
		icon: Building2,
	},
	{
		title: "Features",
		description: "Choose booking, CRM, or targeted voucher flows.",
		icon: SlidersHorizontal,
	},
	{
		title: "Volume",
		description: "Aligned to your monthly WhatsApp activity.",
		icon: MessageSquareText,
	},
];

export function PricingSection() {
	return (
		<section
			id="pricing"
			className="relative overflow-hidden border-slate-100 border-t bg-white py-24 sm:py-32"
		>
			<div className="relative z-10 mx-auto max-w-7xl px-6 lg:px-8">
				<div className="grid grid-cols-1 items-start gap-16 lg:grid-cols-12 lg:gap-24">
					<div className="lg:col-span-7">
						<FadeIn direction="down" className="mb-6">
							<span className="font-bold font-sans text-rose-600 text-xs uppercase tracking-[0.3em]">
								Pricing
							</span>
						</FadeIn>
						<FadeIn direction="up" delay={0.1} className="mb-10">
							<h2 className="font-serif text-5xl text-slate-900 leading-[1] tracking-tight sm:text-7xl">
								Simple. Tailored. <br />
								<span className="font-light text-slate-400 italic">
									Built for Growth.
								</span>
							</h2>
						</FadeIn>
						<FadeIn direction="up" delay={0.2} className="max-w-xl">
							<p className="font-sans text-lg text-slate-600 leading-relaxed">
								DinerzFlow is designed to grow with your business. Whether you
								are a small cafe or a multi-outlet restaurant, we tailor the
								system to fit your operations and growth goals.
							</p>
						</FadeIn>
					</div>

					<div className="border border-slate-200 bg-slate-50 p-10 lg:col-span-5">
						<h3 className="mb-8 border-slate-200 border-b pb-6 font-medium font-serif text-2xl text-slate-900 tracking-tight">
							Custom Plan Drivers
						</h3>

						<StaggeredList stagger={0.08} className="mb-12 space-y-8">
							{pricingDrivers.map((item) => (
								<StaggeredItem
									key={item.title}
									direction="up"
									className="flex items-start gap-6"
								>
									<item.icon
										className="mt-1 h-6 w-6 text-rose-600"
										strokeWidth={1.5}
									/>
									<div>
										<h4 className="font-bold font-sans text-slate-900 text-sm uppercase tracking-widest">
											{item.title}
										</h4>
										<p className="mt-2 font-sans text-slate-500 text-sm">
											{item.description}
										</p>
									</div>
								</StaggeredItem>
							))}
						</StaggeredList>

						<FadeIn direction="up" delay={0.3}>
							<Interactive className="w-full">
								<Link
									to="/dashboard"
									className="group flex w-full items-center justify-between bg-slate-900 px-8 py-5 font-bold font-sans text-white text-xs uppercase tracking-[0.2em] transition-all hover:bg-rose-600"
								>
									<span>Book a Demo</span>
									<ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-2" />
								</Link>
							</Interactive>
							<p className="mt-4 text-center font-bold font-sans text-[10px] text-slate-400 uppercase tracking-widest">
								Limited onboarding slots available.
							</p>
						</FadeIn>
					</div>
				</div>
			</div>
		</section>
	);
}
