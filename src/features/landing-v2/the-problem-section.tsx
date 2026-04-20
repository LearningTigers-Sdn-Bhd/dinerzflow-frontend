import { Image } from "@unpic/react";
import {
	CalendarX,
	MessageSquareOff,
	SearchCode,
	Store,
	UserX,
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
import { ProblemCard } from "./components/problem-card";

const problems = [
	{
		index: 1,
		title: "No Customer Database",
		description:
			"You have no record of who actually eats at your tables. Without a database, you're losing control of your most valuable asset: your customer relationships.",
		icon: UserX,
		color: "text-rose-600",
	},
	{
		index: 2,
		title: "Zero Follow-up Ability",
		description:
			"After customers leave, they're gone forever. You have no way to reach out, send a 'thank you,' or invite them back for a special occasion.",
		icon: SearchCode,
		color: "text-orange-600",
	},
	{
		index: 3,
		title: "The Platform Trap",
		description:
			"Relying solely on walk-ins and high-commission food platforms. You're working hard just to pay the middleman, while they keep all your customer data.",
		icon: Store,
		color: "text-red-600",
	},
	{
		index: 4,
		title: "Missed Enquiries",
		description:
			"WhatsApp messages and booking calls go unanswered during the rush. Every slow reply is a missed reservation and a customer lost to a competitor.",
		icon: MessageSquareOff,
		color: "text-rose-500",
	},
	{
		index: 5,
		title: "Empty Off-Peak Hours",
		description:
			"Quiet weekdays and empty tables during slow hours waste your overhead. Without a system to fill these gaps, you're leaving revenue on the table.",
		icon: CalendarX,
		color: "text-orange-500",
	},
];

export function TheProblemSection() {
	return (
		<section
			id="problem"
			className="relative overflow-hidden bg-white py-24 sm:py-32"
		>
			{/* Editorial background lines */}
			<div className="pointer-events-none absolute inset-0 z-0 flex justify-center overflow-hidden opacity-[0.02]">
				<div className="grid h-full w-full max-w-7xl grid-cols-4 border-slate-900 border-x lg:grid-cols-12">
					{[
						"pl1",
						"pl2",
						"pl3",
						"pl4",
						"pl5",
						"pl6",
						"pl7",
						"pl8",
						"pl9",
						"pl10",
						"pl11",
					].map((id) => (
						<div
							key={id}
							className="hidden h-full border-slate-900 border-r lg:block"
						/>
					))}
				</div>
			</div>

			<div className="relative z-10 mx-auto max-w-7xl px-6 lg:px-8">
				<div className="grid grid-cols-1 items-start gap-16 lg:grid-cols-12 lg:gap-24">
					{/* Left Content */}
					<div className="lg:sticky lg:top-32 lg:col-span-5">
						<FadeIn direction="down" className="mb-6">
							<span className="font-bold font-sans text-rose-600 text-xs uppercase tracking-[0.3em]">
								The Real Challenge
							</span>
						</FadeIn>
						<FadeIn direction="up" delay={0.1} className="mb-10">
							<h2 className="font-serif text-5xl text-slate-900 leading-[1.1] tracking-tight sm:text-6xl">
								Most Restaurants Don’t Have a Traffic Problem — They Have a{" "}
								<br />
								<span className="font-light text-slate-400 italic">
									Retention Problem.
								</span>
							</h2>
						</FadeIn>
						<FadeIn direction="up" delay={0.2} className="max-w-md">
							<p className="font-sans text-lg text-slate-600 leading-relaxed">
								You spent thousands on renovation, marketing, and staff. But
								after customers visit once… they disappear. You’re constantly
								chasing new customers instead of maximizing the ones you already
								have.
							</p>
						</FadeIn>

						<FadeIn direction="up" delay={0.3} className="group relative mt-12">
							<div className="absolute -top-4 -left-4 -z-10 h-full w-full transition-transform duration-500" />
							<Image
								src="/assets/landing/questioning.png"
								alt="Questioning Illustration"
								layout="constrained"
								width={400}
								height={400}
								className="h-auto w-full max-w-sm opacity-80"
							/>
						</FadeIn>
					</div>

					{/* Right Column: Cards */}
					<div className="lg:col-span-7">
						<FadeIn
							direction="up"
							delay={0.4}
							viewportOnce={false}
							className="mt-8 lg:hidden"
						>
							<Carousel
								opts={{
									align: "start",
								}}
							>
								<CarouselContent className="items-stretch">
									{problems.map((problem) => (
										<CarouselItem
											key={problem.title}
											className="h-[24rem] [&>*]:h-full"
										>
											<ProblemCard
												index={problem.index}
												title={problem.title}
												description={problem.description}
												icon={problem.icon}
												iconClassName={problem.color}
											/>
										</CarouselItem>
									))}
								</CarouselContent>

								<CarouselPrevious className="-top-2.5 right-2 ml-auto -translate-x-full -translate-y-full rounded-none border-slate-900 bg-white text-slate-900 shadow-none hover:bg-slate-900 hover:text-white" />
								<CarouselNext className="-top-2.5 right-0 ml-auto -translate-y-full rounded-none border-slate-900 bg-white text-slate-900 shadow-none hover:bg-slate-900 hover:text-white" />
							</Carousel>
						</FadeIn>

						<StaggeredList
							stagger={0.1}
							className="hidden grid-cols-1 gap-8 sm:grid-cols-2 lg:grid"
						>
							{problems.map((problem, idx) => (
								<StaggeredItem
									key={problem.title}
									direction="up"
									className={idx === 1 || idx === 3 ? "lg:translate-y-12" : ""}
								>
									<ProblemCard
										index={problem.index}
										title={problem.title}
										description={problem.description}
										icon={problem.icon}
										iconClassName={problem.color}
									/>
								</StaggeredItem>
							))}
						</StaggeredList>
					</div>
				</div>
			</div>
		</section>
	);
}
