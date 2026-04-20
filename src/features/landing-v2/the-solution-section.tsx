import {
	CalendarCheck,
	CheckCircle2,
	TrendingUp,
	Users,
	Zap,
} from "lucide-react";
import { FadeIn } from "@/components/motion/fade-in";
import {
	StaggeredItem,
	StaggeredList,
} from "@/components/motion/staggered-list";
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
		metric: "01. CUSTOMER ENGINE",
		title: "Turn Every Guest Into a Returning Fan",
		description:
			"Automatically collect data via WhatsApp. Build your own database and own your customer relationships.",
		features: [
			"Collect customer data via WhatsApp",
			"Build your own database",
			"Send follow-ups & promotions",
			"Collect Google Reviews effortlessly",
		],
		summary: "Every visit becomes a long-term relationship.",
	},
	{
		key: "booking-engine",
		variant: "orange" as const,
		desktopClassName: "h-full",
		icon: CalendarCheck,
		metric: "02. BOOKING ENGINE",
		title: "Never Miss a Reservation",
		description: "Instant auto-replies to every enquiry directly via WhatsApp.",
		features: [
			"Instant auto-replies to enquiries",
			"Table booking via WhatsApp",
			"Reduce missed calls",
			"Organize reservations automatically",
		],
		summary: "Faster response = more confirmed bookings.",
	},
	{
		key: "revenue-engine",
		variant: "dark" as const,
		desktopClassName: "h-full",
		icon: TrendingUp,
		metric: "03. REVENUE ENGINE",
		title: "Fill Tables On Demand",
		description: "Bring customers back with targeted vouchers and promotions.",
		features: [
			"Send targeted vouchers",
			"Fill slow days and off-peak",
			"Re-engage past customers",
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
		isFlush: true,
	},
];

const coreBenefits = [
	"Capture every customer",
	"Automate bookings",
	"Bring customers back",
];

export function TheSolutionSection() {
	return (
		<section
			id="solution"
			className="relative overflow-hidden bg-[#faf9f8] py-24 sm:py-32"
		>
			<div className="relative z-10 mx-auto max-w-7xl px-6 lg:px-8">
				{/* Header Section */}
				<div className="mb-20 items-end lg:grid lg:grid-cols-12 lg:gap-16">
					<div className="lg:col-span-7">
						<FadeIn direction="down" className="mb-6">
							<span className="font-bold font-sans text-rose-600 text-xs uppercase tracking-[0.3em]">
								The Solution
							</span>
						</FadeIn>
						<FadeIn direction="up" delay={0.1}>
							<h2 className="font-serif text-5xl text-slate-900 leading-[0.95] tracking-tight sm:text-7xl">
								Meet <span className="italic">DinerzFlow</span> — Your <br />
								<span className="text-rose-600">Growth Engine.</span>
							</h2>
						</FadeIn>
					</div>
					<div className="mt-8 lg:col-span-5 lg:mt-0">
						<FadeIn direction="up" delay={0.2} className="max-w-md">
							<p className="font-sans text-lg text-slate-600 leading-relaxed">
								DinerzFlow is an all-in-one system designed to help restaurants
								scale through the platform your customers already use daily:{" "}
								<span className="border-slate-900 border-b font-bold text-slate-900">
									WhatsApp.
								</span>
							</p>
						</FadeIn>
					</div>
				</div>
			</div>

			{/* Benefits Bar - Truly Full Width */}
			<div className="mb-20 border-slate-200 border-y py-8">
				<div className="mx-auto max-w-7xl px-6 lg:px-8">
					<div className="flex flex-wrap gap-8">
						{coreBenefits.map((benefit, idx) => (
							<FadeIn
								key={benefit}
								direction="up"
								delay={0.3 + idx * 0.1}
								className="flex items-center gap-4"
							>
								<CheckCircle2 className="h-5 w-5 text-rose-600" />
								<span className="font-bold font-sans text-slate-900 text-xs uppercase tracking-[0.2em]">
									{benefit}
								</span>
							</FadeIn>
						))}
					</div>
				</div>
			</div>

			<div className="relative z-10 mx-auto max-w-7xl px-6 lg:px-8">
				{/* Mobile Carousel */}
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
								<CarouselItem key={card.key} className="h-[46rem] [&>*]:h-full">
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
										isFlush={card.isFlush}
									/>
								</CarouselItem>
							))}
						</CarouselContent>

						<CarouselPrevious className="-top-2.5 right-2 ml-auto -translate-x-full -translate-y-full rounded-none border-slate-900 bg-white text-slate-900 shadow-none hover:bg-slate-900 hover:text-white" />
						<CarouselNext className="-top-2.5 right-0 ml-auto -translate-y-full rounded-none border-slate-900 bg-white text-slate-900 shadow-none hover:bg-slate-900 hover:text-white" />
					</Carousel>
				</FadeIn>

				{/* Desktop Bento Grid */}
				<StaggeredList
					stagger={0.15}
					className="hidden grid-cols-1 items-stretch gap-8 md:grid-cols-3 lg:grid"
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
								isFlush={card.isFlush}
							/>
						</StaggeredItem>
					))}
				</StaggeredList>
			</div>
		</section>
	);
}
