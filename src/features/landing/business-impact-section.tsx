import {
	CalendarClock,
	MessageCircleMore,
	MessageSquareDot,
	RefreshCcw,
	Star,
} from "lucide-react";
import { FadeIn, StaggeredItem, StaggeredList } from "@/components/motion";
import { ImpactCard } from "./components/impact-card";

export function BusinessImpactSection() {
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
			title: "Never Miss WhatsApp Messages",
			points: [
				"Organize incoming chats automatically by context.",
				"Keep responses consistent during busy service hours.",
				"Avoid missed messages and lost opportunities.",
			],
			icon: MessageSquareDot,
		},
	];

	return (
		<section
			id="business-impact"
			className="relative min-h-screen overflow-hidden bg-white py-24 pt-20 sm:py-32"
		>
			<div className="mx-auto max-w-7xl px-6 lg:px-8">
				<div className="mx-auto mb-16 max-w-3xl text-center">
					<FadeIn
						direction="none"
						distance={0}
						className="block font-semibold text-base text-rose-600 uppercase leading-7 tracking-widest"
					>
						Business Impact
					</FadeIn>
					<FadeIn
						direction="up"
						delay={0.1}
						className="mt-2 block font-black text-4xl text-slate-900 uppercase leading-tight tracking-tighter sm:text-5xl"
					>
						More Than Just Automation
						<br />
						<span className="text-rose-600">Real Business Impact</span>
					</FadeIn>
					<FadeIn
						direction="up"
						delay={0.2}
						className="mt-6 font-medium text-lg text-slate-600 leading-8"
					>
						With DinerzFlow, your restaurant can respond faster, retain more
						customers, and drive repeat revenue through WhatsApp-powered
						automation.
					</FadeIn>
				</div>

				<StaggeredList
					stagger={0.1}
					className="mx-auto grid max-w-2xl grid-cols-1 gap-px border border-slate-200 bg-slate-200 shadow-xl lg:max-w-none lg:grid-cols-6"
				>
					{impacts.map((impact, idx) => (
						<StaggeredItem
							key={impact.title}
							direction="up"
							className={idx >= 3 ? "lg:col-span-3" : "lg:col-span-2"}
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

				<FadeIn direction="up" delay={0.4} className="mt-14 text-center">
					<p className="font-bold text-slate-500 text-sm uppercase tracking-wider underline decoration-2 underline-offset-4">
						This is not just a tool. It is a growth system for your restaurant.
					</p>
				</FadeIn>
			</div>
		</section>
	);
}
