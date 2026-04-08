import { Image } from "@unpic/react";
import {
	CalendarX,
	MessageSquareOff,
	SearchCode,
	Store,
	UserX,
} from "lucide-react";
import { FadeIn, StaggeredItem, StaggeredList } from "@/components/motion";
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
			className="min-h-screen py-24 pt-20 bg-slate-50 sm:py-32 relative"
		>
			<div className="mx-auto max-w-7xl px-6 lg:px-8 relative z-10">
				<div className="flex flex-col lg:flex-row gap-16 lg:gap-24 items-stretch">
					{/* Left Column: Sticky Header */}
					<div className="lg:w-5/12 relative">
						<div className="lg:sticky lg:top-32 space-y-8 h-fit">
							<div>
								<FadeIn
									direction="up"
									distance={10}
									className="text-base font-semibold leading-7 text-rose-600 uppercase tracking-wider block"
								>
									The Real Challenge
								</FadeIn>
								<FadeIn
									direction="up"
									delay={0.1}
									className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl leading-tight text-balance"
								>
									Most Restaurants Don’t Have a Traffic Problem — They Have a{" "}
									<span className="text-rose-600">Retention Problem.</span>
								</FadeIn>
								<FadeIn
									direction="up"
									delay={0.2}
									className="mt-6 text-lg leading-8 text-slate-600 font-medium"
								>
									You spent thousands on renovation, marketing, and staff. But
									after customers visit once… they disappear. You’re constantly
									chasing new customers instead of maximizing the ones you
									already have.
								</FadeIn>
							</div>

							{/* Illustration */}
							<FadeIn
								direction="none"
								delay={0.3}
								className="relative w-full h-auto flex items-center justify-center lg:justify-start"
							>
								<Image
									src="/assets/landing/questioning.png"
									alt="Questioning Illustration"
									layout="constrained"
									width={400}
									height={400}
									className="w-full h-auto max-w-sm drop-shadow-xl rounded-2xl"
								/>
							</FadeIn>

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
												className="h-[26rem] [&>*]:h-full"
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

									<CarouselPrevious className="-top-2.5 right-2 ml-auto -translate-x-full -translate-y-full border-slate-300 bg-white text-slate-700 shadow-sm hover:border-slate-400 hover:bg-slate-100 hover:text-slate-800 lg:top-1/2 lg:-left-12 lg:m-0 lg:translate-x-0 lg:-translate-y-1/2 xl:-left-16" />
									<CarouselNext className="-top-2.5 right-0 ml-auto -translate-y-full border-slate-300 bg-white text-slate-700 shadow-sm hover:border-slate-400 hover:bg-slate-100 hover:text-slate-800 lg:top-1/2 lg:-right-12 lg:m-0 lg:-translate-y-1/2 xl:-right-16" />
								</Carousel>
							</FadeIn>
						</div>
					</div>

					{/* Right Column: Scrolling Problem Cards */}
					<StaggeredList
						stagger={0.05}
						viewportAmount={0.1}
						className="hidden lg:flex lg:w-7/12 flex-col gap-10 lg:gap-12 pb-4"
					>
						{problems.map((problem, idx) => (
							<StaggeredItem
								key={problem.title}
								direction="right"
								className={idx % 2 !== 0 ? "lg:ml-12 lg:-mr-12" : ""}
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
		</section>
	);
}
