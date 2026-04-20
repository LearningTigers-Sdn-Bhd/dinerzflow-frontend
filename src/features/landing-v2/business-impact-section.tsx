import {
	CalendarClock,
	MessageCircleMore,
	MessageSquareDot,
	RefreshCcw,
	Star,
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
import { ImpactCard } from "./components/impact-card";

const impacts = [
	{
		title: "Increase Repeat Customers",
		points: [
			"Capture diner details automatically through WhatsApp.",
			"Send timely follow-ups and targeted promotions.",
			"Turn one-time guests into repeat customers.",
		],
		icon: RefreshCcw,
	},
	{
		title: "Instant Enquiry Response",
		points: [
			"Auto-reply to booking and enquiry messages instantly.",
			"Reduce drop-offs caused by delayed responses.",
			"Convert more chats into confirmed bookings.",
		],
		icon: MessageCircleMore,
	},
	{
		title: "Fill Slow-Day Tables",
		points: [
			"Launch targeted offers for off-peak periods.",
			"Re-engage past diners with relevant promotions.",
			"Improve weekday table utilization and revenue.",
		],
		icon: CalendarClock,
	},
	{
		title: "Get More Google Reviews",
		points: [
			"Prompt happy guests at the right moment.",
			"Make review requests simple and frictionless.",
			"Build stronger social proof over time.",
		],
		icon: Star,
	},
	{
		title: "Never Miss Messages",
		points: [
			"Organize incoming chats automatically by context.",
			"Keep responses consistent during busy hours.",
			"Avoid missed messages and lost opportunities.",
		],
		icon: MessageSquareDot,
	},
];

export function BusinessImpactSection() {
	return (
		<section
			id="business-impact"
			className="relative overflow-hidden border-slate-100 border-t bg-white py-24 sm:py-32"
		>
			<div className="mx-auto max-w-7xl px-6 lg:px-8">
				<div className="mb-20 items-end lg:grid lg:grid-cols-12 lg:gap-16">
					<div className="lg:col-span-8">
						<FadeIn direction="down" className="mb-6">
							<span className="font-bold font-sans text-rose-600 text-xs uppercase tracking-[0.3em]">
								The Outcome
							</span>
						</FadeIn>
						<FadeIn direction="up" delay={0.1}>
							<h2 className="font-serif text-5xl text-slate-900 leading-[1] tracking-tight sm:text-7xl">
								More Than Automation. <br />
								<span className="font-light text-slate-400 italic">
									Real Business Impact.
								</span>
							</h2>
						</FadeIn>
					</div>
					<div className="mt-8 lg:col-span-4 lg:mt-0">
						<FadeIn direction="up" delay={0.2}>
							<p className="font-sans text-lg text-slate-600 leading-relaxed">
								With DinerzFlow, your restaurant can respond faster, retain more
								customers, and drive repeat revenue through WhatsApp-powered
								automation.
							</p>
						</FadeIn>
					</div>
				</div>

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
							{impacts.map((impact) => (
								<CarouselItem
									key={`carousel-${impact.title}`}
									className="h-[26rem] [&>*]:h-full"
								>
									<ImpactCard
										title={impact.title}
										points={impact.points}
										icon={impact.icon}
										className="h-full"
									/>
								</CarouselItem>
							))}
						</CarouselContent>

						<CarouselPrevious className="-top-2.5 right-2 ml-auto -translate-x-full -translate-y-full rounded-none border-slate-900 bg-white text-slate-900 shadow-none hover:bg-slate-900 hover:text-white" />
						<CarouselNext className="-top-2.5 right-0 ml-auto -translate-y-full rounded-none border-slate-900 bg-white text-slate-900 shadow-none hover:bg-slate-900 hover:text-white" />
					</Carousel>
				</FadeIn>

				{/* Desktop Centered Flex Grid */}
				<StaggeredList
					stagger={0.1}
					className="hidden flex-wrap justify-center gap-8 lg:flex"
				>
					{impacts.map((impact) => (
						<StaggeredItem
							key={impact.title}
							direction="up"
							className="w-full md:w-[calc(50%-1.5rem)] lg:w-[calc(33.333%-2rem)]"
						>
							<ImpactCard
								title={impact.title}
								points={impact.points}
								icon={impact.icon}
								className="h-full"
							/>
						</StaggeredItem>
					))}
				</StaggeredList>

				<FadeIn
					direction="up"
					delay={0.4}
					className="mt-20 border-slate-100 border-t pt-10 text-center"
				>
					<p className="font-serif text-2xl text-slate-400 italic">
						"This is not just a tool. It is a growth system for your
						restaurant."
					</p>
				</FadeIn>
			</div>
		</section>
	);
}
