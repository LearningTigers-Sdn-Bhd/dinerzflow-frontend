import { Link } from "@tanstack/react-router";
import {
	ArrowRight,
	Building2,
	MessageSquareText,
	SlidersHorizontal,
} from "lucide-react";
import {
	FadeIn,
	Interactive,
	StaggeredItem,
	StaggeredList,
} from "@/components/motion";

const pricingDrivers = [
	{
		title: "Your number of outlets",
		description:
			"From one neighborhood cafe to multiple branches, the setup scales with your operation.",
		icon: Building2,
		iconColor: "text-emerald-300",
	},
	{
		title: "Features required",
		description:
			"Choose what fits your growth goals: booking, customer CRM, and targeted voucher flows.",
		icon: SlidersHorizontal,
		iconColor: "text-orange-300",
	},
	{
		title: "Message volume",
		description:
			"Plans are aligned to your monthly WhatsApp activity so performance stays consistent as you grow.",
		icon: MessageSquareText,
		iconColor: "text-rose-400",
	},
];

export function PricingSection() {
	return (
		<section
			id="pricing"
			className="relative overflow-hidden py-20 pt-20 sm:py-24"
		>
			<div className="relative z-10 mx-auto max-w-7xl px-6 lg:px-8">
				<div className="grid grid-cols-1 gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:gap-10">
					<div className="mx-auto max-w-2xl text-left md:text-center lg:mx-0 lg:text-left">
						<FadeIn direction="up" viewportOnce={false}>
							<h2 className="text-balance text-3xl font-black uppercase leading-[1.05] tracking-tight text-white sm:text-5xl lg:text-6xl">
								Simple Pricing.
								<br />
								<span className="bg-gradient-to-r from-emerald-300 via-rose-300 to-orange-300 bg-clip-text text-transparent">
									Built for Restaurant Growth
								</span>
							</h2>
						</FadeIn>

						<FadeIn direction="up" delay={0.1} viewportOnce={false}>
							<p className="mt-5 text-balance text-base font-medium leading-relaxed text-slate-200 sm:mt-6 sm:text-lg">
								DinerzFlow is designed to grow with your business. Whether you
								are a small cafe or a multi-outlet restaurant, we tailor the
								system to fit your operations and growth goals.
							</p>
						</FadeIn>
					</div>

					<div className="mx-auto w-full max-w-md text-center md:max-w-xl md:text-left lg:ml-auto lg:max-w-md lg:text-left">
						<FadeIn direction="up" delay={0.15} viewportOnce={false}>
							<p className="text-sm font-semibold tracking-wide text-slate-300">
								Pricing depends on:
							</p>
						</FadeIn>

						<StaggeredList
							stagger={0.08}
							delay={0.2}
							viewportOnce={false}
							className="mt-4 divide-y divide-white/10 border-y border-white/10 text-center md:text-left lg:text-left"
						>
							{pricingDrivers.map((item) => (
								<StaggeredItem key={item.title} direction="up" className="py-4">
									<div className="flex items-start justify-center gap-3 md:justify-start lg:justify-start">
										<item.icon className={`mt-0.5 h-6 w-6 ${item.iconColor}`} />
										<div>
											<h3 className="text-base font-bold text-white">
												{item.title}
											</h3>
											<p className="mt-1 text-balance text-sm leading-relaxed text-slate-300">
												{item.description}
											</p>
										</div>
									</div>
								</StaggeredItem>
							))}
						</StaggeredList>

						<FadeIn
							direction="up"
							delay={0.3}
							viewportOnce={false}
							className="mt-7 flex flex-col items-center"
						>
							<Interactive>
								<Link
									to="/dashboard"
									className="inline-flex w-full max-w-sm self-center items-center justify-center rounded-full bg-orange-500 px-6 py-3.5 text-balance text-sm font-bold text-white shadow-[0_18px_40px_rgba(249,115,22,0.3)] transition-all duration-300 hover:bg-orange-400 hover:-translate-y-0.5 sm:w-auto sm:px-9 sm:py-4 sm:text-base"
								>
									Book a Demo to Get Your Custom Plan
									<ArrowRight className="ml-2 h-5 w-5" />
								</Link>
							</Interactive>
							<p className="mt-3 w-full max-w-sm text-center text-xs text-slate-400">
								Limited onboarding slots available for early restaurants.
							</p>
						</FadeIn>
					</div>
				</div>
			</div>
		</section>
	);
}
