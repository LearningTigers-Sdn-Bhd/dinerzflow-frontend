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
			className="min-h-screen py-24 pt-20 bg-white sm:py-32 relative overflow-hidden"
		>
			<div className="mx-auto max-w-7xl px-6 lg:px-8">
				<div className="mx-auto max-w-3xl text-center mb-16">
					<FadeIn
						direction="none"
						distance={0}
						className="text-base font-semibold leading-7 text-rose-600 uppercase tracking-widest block"
					>
						Business Impact
					</FadeIn>
					<FadeIn
						direction="up"
						delay={0.1}
						className="mt-2 text-4xl font-black tracking-tighter text-slate-900 sm:text-5xl uppercase leading-tight block"
					>
						More Than Just Automation
						<br />
						<span className="text-rose-600">Real Business Impact</span>
					</FadeIn>
					<FadeIn
						direction="up"
						delay={0.2}
						className="mt-6 text-lg leading-8 text-slate-600 font-medium"
					>
						With DinerzFlow, your restaurant can respond faster, retain more
						customers, and drive repeat revenue through WhatsApp-powered
						automation.
					</FadeIn>
				</div>

				<StaggeredList
					stagger={0.1}
					className="mx-auto grid max-w-2xl grid-cols-1 gap-px bg-slate-200 lg:max-w-none lg:grid-cols-6 shadow-xl border border-slate-200"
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
					<p className="text-sm font-bold text-slate-500 uppercase tracking-wider underline underline-offset-4 decoration-2">
						This is not just a tool. It is a growth system for your restaurant.
					</p>
				</FadeIn>
			</div>
		</section>
	);
}
