import { BadgeCheck, MessageCircleHeart, Smartphone, Zap } from "lucide-react";
import { SiWhatsapp } from "react-icons/si";
import {
	FadeIn,
	Interactive,
	StaggeredItem,
	StaggeredList,
} from "@/components/motion";
import { WhatsappBenefitCard } from "./components/whatsapp-benefit-card";

const benefits = [
	{
		title: "Used Daily by Diners",
		points: [
			"Your customers already spend time on WhatsApp every day.",
			"No extra app downloads or account creation steps.",
			"Conversations happen in a channel they trust and understand.",
		],
		icon: Smartphone,
	},
	{
		title: "Read Almost Instantly",
		points: [
			"Messages are usually seen in minutes, not hours.",
			"Fast visibility means faster booking decisions.",
			"Critical enquiries do not get buried in crowded inboxes.",
		],
		icon: Zap,
	},
	{
		title: "Feels More Personal",
		points: [
			"Chats feel direct compared to email blasts or app push alerts.",
			"A conversational format creates stronger diner relationships.",
			"Customers can ask and reply naturally in one thread.",
		],
		icon: MessageCircleHeart,
	},
	{
		title: "Higher Engagement",
		points: [
			"Restaurants typically see stronger response behavior on WhatsApp.",
			"Targeted campaigns convert better when replies are frictionless.",
			"More responses translate into more returning table bookings.",
		],
		icon: BadgeCheck,
	},
];

export function WhyWhatsappSection() {
	return (
		<section
			id="why-whatsapp"
			className="relative overflow-hidden py-24 pt-20 sm:py-32"
		>
			<div className="relative z-10 mx-auto max-w-7xl px-6 lg:px-8">
				<div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-2 lg:gap-16">
					<StaggeredList
						stagger={0.08}
						viewportOnce={false}
						className="order-2 grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-5 lg:order-1"
					>
						{benefits.map((benefit) => (
							<StaggeredItem
								key={benefit.title}
								direction="up"
								className="h-full"
							>
								<WhatsappBenefitCard
									title={benefit.title}
									points={benefit.points}
									icon={benefit.icon}
								/>
							</StaggeredItem>
						))}
					</StaggeredList>

					<div className="order-1 flex h-full flex-col gap-10 py-2 text-white lg:order-2 lg:items-end">
						<FadeIn
							direction="up"
							viewportOnce={false}
							className="order-2 text-left lg:order-1 lg:ml-auto lg:text-right"
						>
							<h2 className="text-5xl font-black uppercase leading-[1.05] tracking-tight text-white">
								Why WhatsApp Works
								<br />
								<span className="text-emerald-300">
									Better Than Anything Else
								</span>
							</h2>
							<p className="mt-6 max-w-xl text-lg font-medium leading-relaxed text-stone-200 lg:text-right">
								No need to force customers onto unfamiliar platforms. DinerzFlow
								uses the channel your diners already open first, making every
								booking message and follow-up feel natural.
							</p>
						</FadeIn>

						<FadeIn
							direction="up"
							delay={0.1}
							viewportOnce={false}
							className="order-1 mt-2 flex justify-center lg:order-2 lg:mt-10"
						>
							<Interactive>
								<SiWhatsapp className="h-40 w-40 text-emerald-300/90 drop-shadow-[0_0_20px_rgba(52,211,153,0.35)] lg:h-44 lg:w-44 xl:h-48 xl:w-48" />
							</Interactive>
						</FadeIn>
					</div>
				</div>
			</div>
		</section>
	);
}
