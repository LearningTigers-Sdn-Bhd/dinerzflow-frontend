import {
	CalendarCheck,
	CheckCircle2,
	TrendingUp,
	Users,
	Zap,
} from "lucide-react";
import { FadeIn, StaggeredItem, StaggeredList } from "@/components/motion";
import {
	Carousel,
	CarouselContent,
	CarouselItem,
	CarouselNext,
	CarouselPrevious,
} from "@/components/ui/carousel";
import { SolutionCard } from "./components/solution-card";

const solutionCards = [
	{
		key: "customer-engine",
		variant: "rose" as const,
		desktopClassName: "md:col-span-2 h-full",
		icon: Users,
		metric: "1. CUSTOMER ENGINE",
		title: "Turn Every Guest Into a Returning Fan",
		description:
			"Automatically collect data via WhatsApp. Build your own database and own your customer relationships.",
		features: [
			"Automatically collect customer data via WhatsApp",
			"Build your own database (no more platform reliance)",
			"Send follow-ups, promotions, and updates",
			"Collect Google Reviews effortlessly",
		],
		summary: "Every visit becomes a long-term relationship.",
	},
	{
		key: "booking-engine",
		variant: "orange" as const,
		desktopClassName: "h-full",
		icon: CalendarCheck,
		metric: "2. BOOKING ENGINE",
		title: "Never Miss a Reservation",
		description: "Instant auto-replies to every enquiry directly via WhatsApp.",
		features: [
			"Instant auto-replies to enquiries",
			"Table booking directly via WhatsApp",
			"Reduce missed calls and slow responses",
			"Organize reservations automatically",
		],
		summary: "Faster response = more confirmed bookings.",
	},
	{
		key: "revenue-engine",
		variant: "dark" as const,
		desktopClassName: "h-full",
		icon: TrendingUp,
		metric: "3. REVENUE ENGINE",
		title: "Fill Tables On Demand",
		description: "Bring customers back with targeted vouchers and promotions.",
		features: [
			"Send targeted vouchers & promotions",
			"Fill slow days and off-peak hours",
			"Re-engage past customers instantly",
		],
		summary: "Turn quiet days into profitable ones.",
	},
	{
		key: "whatsapp-platform",
		variant: "white" as const,
		desktopClassName: "md:col-span-2 h-full",
		icon: Zap,
		title: "The Platform Your Customers Already Use",
		description:
			"DinerzFlow runs entirely where your customers already are: WhatsApp. Messages are read instantly, ensuring your growth system never goes ignored.",
		actionLabel: "See how it works",
		image:
			"https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&q=80&w=800&h=600",
	},
];

export function TheSolutionSection() {
	const coreBenefits = [
		"Capture every customer",
		"Automate bookings",
		"Bring customers back again and again",
	];

	return (
		<section
			id="solution"
			className="relative min-h-screen overflow-hidden bg-white py-24 pt-20 sm:py-32"
		>
			{/* Decorative background blur */}
			<div className="pointer-events-none absolute top-0 left-1/2 h-[400px] w-[800px] -translate-x-1/2 rounded-full bg-rose-200/20 blur-[120px]" />

			<div className="relative z-10 mx-auto max-w-7xl px-6 lg:px-8">
				{/* Section Header: Section 3 Content */}
				<div className="mb-16 flex flex-col items-center text-center md:mb-24">
					<FadeIn
						direction="none"
						distance={0}
						className="mb-6 inline-flex items-center gap-2 rounded-full bg-white px-3 py-1.5 shadow-sm ring-1 ring-slate-900/5 sm:px-4 sm:py-2"
					>
						<span className="h-1.5 w-1.5 animate-pulse rounded-full bg-rose-500 sm:h-2 sm:w-2" />
						<span className="font-semibold text-slate-800 text-xs uppercase tracking-wide sm:text-sm">
							The Solution
						</span>
					</FadeIn>
					<FadeIn
						direction="up"
						delay={0.1}
						className="text-balance font-black text-4xl text-slate-900 uppercase leading-[1.1] tracking-tighter sm:text-6xl"
					>
						Meet DinerzFlow — Your <br />
						<span className="text-rose-600">Restaurant Growth Engine.</span>
					</FadeIn>
					<FadeIn
						direction="up"
						delay={0.2}
						className="mt-6 max-w-2xl font-medium text-lg text-slate-600 sm:text-xl"
					>
						DinerzFlow is an all-in-one system designed to help restaurants
						scale through the platform your customers already use daily:{" "}
						<span className="font-bold text-slate-900">WhatsApp.</span>
					</FadeIn>

					<div className="mt-10 flex flex-wrap justify-center gap-3 sm:gap-6">
						{coreBenefits.map((benefit, idx) => (
							<FadeIn
								key={benefit}
								direction="up"
								delay={0.3 + idx * 0.1}
								className="flex items-center gap-2 rounded-full border border-slate-100 bg-slate-50 px-3.5 py-2 shadow-sm sm:gap-3 sm:px-5 sm:py-3"
							>
								<CheckCircle2 className="h-4 w-4 text-rose-600 sm:h-5 sm:w-5" />
								<span className="font-bold text-[10px] text-slate-900 uppercase tracking-tight sm:text-sm">
									{benefit}
								</span>
							</FadeIn>
						))}
					</div>
				</div>

				<FadeIn
					direction="up"
					delay={0.1}
					viewportOnce={false}
					className="lg:hidden"
				>
					<Carousel
						opts={{
							align: "start",
						}}
					>
						<CarouselContent className="items-stretch">
							{solutionCards.map((card) => (
								<CarouselItem key={card.key} className="h-[42rem] [&>*]:h-full">
									<SolutionCard
										variant={card.variant}
										className="h-full"
										icon={card.icon}
										metric={card.metric}
										title={card.title}
										description={card.description}
										features={card.features}
										summary={card.summary}
										actionLabel={card.actionLabel}
										image={card.image}
									/>
								</CarouselItem>
							))}
						</CarouselContent>

						<CarouselPrevious className="-top-2.5 right-2 ml-auto -translate-x-full -translate-y-full border-slate-300 bg-white text-slate-700 shadow-sm hover:border-slate-400 hover:bg-slate-100 hover:text-slate-800 lg:top-1/2 lg:-left-12 lg:m-0 lg:translate-x-0 lg:-translate-y-1/2 xl:-left-16" />
						<CarouselNext className="-top-2.5 right-0 ml-auto -translate-y-full border-slate-300 bg-white text-slate-700 shadow-sm hover:border-slate-400 hover:bg-slate-100 hover:text-slate-800 lg:top-1/2 lg:-right-12 lg:m-0 lg:-translate-y-1/2 xl:-right-16" />
					</Carousel>
				</FadeIn>

				{/* Bento Grid: Section 4 Content (Subsections) */}
				<StaggeredList
					stagger={0.15}
					className="hidden grid-cols-1 items-stretch gap-6 md:grid-cols-3 lg:grid"
				>
					{solutionCards.map((card) => (
						<StaggeredItem
							key={card.key}
							direction="up"
							className={card.desktopClassName}
						>
							<SolutionCard
								variant={card.variant}
								className="h-full"
								icon={card.icon}
								metric={card.metric}
								title={card.title}
								description={card.description}
								features={card.features}
								summary={card.summary}
								actionLabel={card.actionLabel}
								image={card.image}
							/>
						</StaggeredItem>
					))}
				</StaggeredList>
			</div>
		</section>
	);
}
