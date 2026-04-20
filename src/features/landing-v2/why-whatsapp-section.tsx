import { MessageCircleHeart, Smartphone, Zap } from "lucide-react";
import { SiWhatsapp } from "react-icons/si";
import { FadeIn } from "@/components/motion/fade-in";
import { Interactive } from "@/components/motion/interactive";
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
import { WhatsappBenefitCard } from "./components/whatsapp-benefit-card";

const benefits = [
	{
		title: "Used Daily by Diners",
		points: [
			"Your customers already spend time on WhatsApp every day.",
			"No extra app downloads or account creation steps.",
			"Conversations happen in a channel they trust.",
		],
		icon: Smartphone,
	},
	{
		title: "Read Almost Instantly",
		points: [
			"Messages are usually seen in minutes, not hours.",
			"Fast visibility means faster booking decisions.",
			"Critical enquiries do not get buried in inboxes.",
		],
		icon: Zap,
	},
	{
		title: "Feels More Personal",
		points: [
			"Chats feel direct compared to email blasts or push alerts.",
			"A conversational format creates stronger relationships.",
			"Customers can reply naturally in one thread.",
		],
		icon: MessageCircleHeart,
	},
	{
		title: "Higher Engagement",
		points: [
			"Restaurants see stronger response behavior on WhatsApp.",
			"Targeted campaigns convert better when frictionless.",
			"More responses translate into more table bookings.",
		],
		icon: Zap,
	},
];

export function WhyWhatsappSection() {
	return (
		<section
			id="why-whatsapp"
			className="relative overflow-hidden bg-slate-950 py-24 sm:py-32"
		>
			{/* Abstract background detail */}
			<div className="absolute top-0 right-0 h-full w-1/2 origin-top translate-x-1/4 -skew-x-12 transform bg-emerald-500/5" />

			<div className="relative z-10 mx-auto max-w-7xl px-6 lg:px-8">
				<div className="grid grid-cols-1 items-start gap-16 lg:grid-cols-12 lg:gap-24">
					{/* Left: Benefits Grid */}
					<div className="order-2 lg:order-1 lg:col-span-7">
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
									{benefits.map((benefit) => (
										<CarouselItem
											key={`carousel-${benefit.title}`}
											className="h-[24rem] [&>*]:h-full"
										>
											<WhatsappBenefitCard
												title={benefit.title}
												points={benefit.points}
												icon={benefit.icon}
												className="h-full"
											/>
										</CarouselItem>
									))}
								</CarouselContent>

								<CarouselPrevious className="-top-2.5 right-2 ml-auto -translate-x-full -translate-y-full rounded-none border-emerald-400 bg-transparent text-emerald-400 shadow-none hover:bg-emerald-400 hover:text-slate-950" />
								<CarouselNext className="-top-2.5 right-0 ml-auto -translate-y-full rounded-none border-emerald-400 bg-transparent text-emerald-400 shadow-none hover:bg-emerald-400 hover:text-slate-950" />
							</Carousel>
						</FadeIn>

						{/* Desktop Grid */}
						<StaggeredList
							stagger={0.08}
							className="hidden grid-cols-1 gap-8 sm:grid-cols-2 lg:grid"
						>
							{benefits.map((benefit) => (
								<StaggeredItem key={benefit.title} direction="up">
									<WhatsappBenefitCard
										title={benefit.title}
										points={benefit.points}
										icon={benefit.icon}
									/>
								</StaggeredItem>
							))}
						</StaggeredList>
					</div>

					{/* Right: Text & Icon */}
					<div className="relative order-1 lg:order-2 lg:col-span-5">
						{/* Mobile background icon - hidden on desktop */}
						<div className="pointer-events-none absolute top-1/2 left-1/2 -z-10 -translate-x-1/2 -translate-y-1/2 opacity-[0.08] lg:hidden">
							<SiWhatsapp className="h-80 w-80 text-emerald-400" />
						</div>

						<FadeIn direction="down" className="mb-6">
							<span className="font-bold font-sans text-emerald-400 text-xs uppercase tracking-[0.3em]">
								The Platform
							</span>
						</FadeIn>
						<FadeIn direction="up" delay={0.1} className="mb-10">
							<h2 className="font-serif text-5xl text-white leading-[1] tracking-tight sm:text-7xl">
								Why WhatsApp <br />
								<span className="text-emerald-300 italic">Works Better.</span>
							</h2>
						</FadeIn>
						<FadeIn direction="up" delay={0.2} className="mb-16">
							<p className="font-sans text-lg text-slate-400 leading-relaxed">
								No need to force customers onto unfamiliar platforms. DinerzFlow
								uses the channel your diners already open first, making every
								booking and follow-up feel natural.
							</p>
						</FadeIn>

						<FadeIn
							direction="none"
							delay={0.3}
							className="hidden justify-start lg:flex"
						>
							<Interactive>
								<div className="group relative">
									<div className="absolute inset-0 bg-emerald-400/20 blur-3xl transition-all group-hover:bg-emerald-400/30" />
									<SiWhatsapp className="relative h-32 w-32 text-emerald-400/90" />
								</div>
							</Interactive>
						</FadeIn>
					</div>
				</div>
			</div>
		</section>
	);
}
