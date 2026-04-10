import * as React from "react";
import { FadeIn } from "@/components/motion";
import { Badge } from "@/components/ui/badge";
import {
	Carousel,
	type CarouselApi,
	CarouselContent,
	CarouselItem,
	CarouselNext,
	CarouselPrevious,
} from "@/components/ui/carousel";
import { cn } from "@/lib/utils";
import { EarlyTestimonialDisclaimerCard } from "./components/early-testimonial-disclaimer-card";

const testimonials = [
	{
		name: "Aina Rahman",
		role: "Owner, Neighborhood Cafe",
		avatar: "https://mockmind-api.uifaces.co/content/human/97.jpg",
		testimonial:
			"Before DinerzFlow, we missed a lot of WhatsApp enquiries during peak hours. Now replies are instant, and we convert more chats into confirmed bookings.",
	},
	{
		name: "Daniel Wong",
		role: "Operations Lead, Casual Dining Group",
		avatar: "https://mockmind-api.uifaces.co/content/human/80.jpg",
		testimonial:
			"We finally have a cleaner way to capture customer contacts from daily traffic. Follow-ups are easier, and we are seeing more returning diners week by week.",
	},
	{
		name: "Nur Izzati",
		role: "Restaurant Manager, Family Bistro",
		avatar: "https://mockmind-api.uifaces.co/content/human/113.jpg",
		testimonial:
			"The WhatsApp-first flow feels natural for our customers. Booking interactions are smoother, and our team spends less time juggling manual replies.",
	},
	{
		name: "Marcus Lee",
		role: "Co-Founder, Multi-Outlet F&B Brand",
		avatar: "https://mockmind-api.uifaces.co/content/human/90.jpg",
		testimonial:
			"Targeted promotions helped us reactivate past customers during quieter days. It gave us a practical way to improve weekday table occupancy.",
	},
	{
		name: "Siti Hajar",
		role: "GM, Urban Grill House",
		avatar: "https://mockmind-api.uifaces.co/content/human/116.jpg",
		testimonial:
			"We like that the system supports both customer capture and repeat engagement in one flow. It is straightforward for staff and clear for guests.",
	},
	{
		name: "Kevin Tan",
		role: "Founder, Modern Kopitiam",
		avatar: "https://mockmind-api.uifaces.co/content/human/112.jpg",
		testimonial:
			"DinerzFlow gave us a better retention rhythm-capture, follow-up, and return visit. It is helping us build consistency instead of relying on luck.",
	},
];

export function EarlyTestimonySection() {
	const [api, setApi] = React.useState<CarouselApi | null>(null);
	const [count, setCount] = React.useState(0);
	const [current, setCurrent] = React.useState(0);

	React.useEffect(() => {
		if (!api) {
			return;
		}

		setCount(api.scrollSnapList().length);
		setCurrent(api.selectedScrollSnap() + 1);

		api.on("select", () => {
			setCurrent(api.selectedScrollSnap() + 1);
		});
	}, [api]);

	return (
		<section
			id="testimonials"
			className="relative min-h-screen overflow-hidden bg-white py-24 pt-20 sm:py-32"
		>
			<div className="absolute top-0 right-0 translate-x-1/4 -translate-y-12">
				<div className="h-96 w-96 rounded-full bg-rose-50 opacity-50 blur-3xl" />
			</div>

			<div className="relative z-10 mx-auto px-6 py-12 sm:py-14">
				<FadeIn
					direction="up"
					viewportOnce={false}
					className="mx-auto mb-16 grid max-w-6xl grid-cols-1 gap-8 md:mb-20 md:grid-cols-2 md:gap-12 lg:divide-x lg:divide-dashed lg:divide-primary"
				>
					<div className="text-left">
						<Badge
							variant="outline"
							className="h-auto border-rose-200 bg-rose-50 px-3 py-1 font-black text-rose-600 text-xs uppercase tracking-[0.2em]"
						>
							Early Partner Results
						</Badge>
						<p className="mt-4 font-black text-4xl text-slate-900 uppercase leading-[1.1] tracking-tighter sm:text-5xl">
							Built for Real <br />
							<span className="text-rose-600">Restaurant Challenges</span>
						</p>
					</div>
					<div className="lg:flex lg:items-end lg:justify-end lg:pl-12">
						<p className="w-auto text-left font-medium text-lg text-slate-600 leading-8 lg:max-w-md lg:text-right">
							DinerzFlow is working with early partner restaurants to capture
							more customer contacts, improve response times, and drive repeat
							visits through targeted WhatsApp offers.
						</p>
					</div>
				</FadeIn>

				<div className="mx-auto mt-20 max-w-6xl space-y-10 md:mt-16 md:space-y-12">
					<FadeIn
						direction="up"
						delay={0.1}
						viewportOnce={false}
						className="space-y-4"
					>
						<p className="inline-flex items-center gap-2 font-black text-amber-600 text-xs uppercase tracking-[0.2em]">
							<span className="h-1.5 w-1.5 rounded-full bg-amber-600" />
							Disclaimer
						</p>
						<EarlyTestimonialDisclaimerCard
							title="Early Partner"
							highlight="Disclaimer"
							description="We are currently rolling out with selected restaurants. Outcomes vary by location, offer strategy, and response workflow."
							bullets={[
								"Early metrics are directional and should not be treated as guaranteed outcomes.",
								"Performance depends on campaign quality, staffing responsiveness, and execution consistency.",
								"We refine messaging and flows together during onboarding to improve results over time.",
							]}
						/>
					</FadeIn>

					<FadeIn
						direction="up"
						delay={0.2}
						viewportOnce={false}
						className="space-y-4"
					>
						<p className="inline-flex items-center gap-2 font-black text-amber-600 text-xs uppercase tracking-[0.2em]">
							<span className="h-1.5 w-1.5 rounded-full bg-amber-600" />
							Early Results
						</p>
						<Carousel
							opts={{
								align: "start",
							}}
							setApi={setApi}
						>
							<CarouselContent className="items-stretch">
								{testimonials.map(({ name, avatar, role, testimonial }) => (
									<CarouselItem key={name} className="h-[28rem] md:h-[24rem]">
										<div className="relative flex h-full gap-12 rounded-lg border border-orange-200 bg-orange-50 p-8 pt-16 pr-8 md:pt-8">
											<span className="absolute top-4 left-6 font-mono text-7xl text-orange-400 md:hidden">
												&#8220;
											</span>

											<div className="flex flex-col gap-8 md:gap-16">
												<p className="grow font-medium text-orange-900 text-xl leading-relaxed tracking-normal sm:font-semibold sm:text-2xl sm:leading-[1.45] lg:text-3xl">
													{testimonial}
												</p>
												<div className="flex items-center gap-4">
													<img
														alt={name}
														className="aspect-square h-12 w-12 rounded-full object-cover"
														src={avatar}
													/>
													<div className="flex flex-col">
														<p className="font-semibold text-lg text-orange-800">
															{name}
														</p>
														<p className="text-orange-700 text-sm">{role}</p>
													</div>
												</div>
											</div>
											<div className="hidden aspect-square max-w-60 rounded-lg md:block" />
										</div>
									</CarouselItem>
								))}
							</CarouselContent>

							<CarouselPrevious className="-top-2.5 right-2 ml-auto -translate-x-full -translate-y-full border-orange-300 bg-orange-50 text-orange-700 shadow-sm hover:border-orange-400 hover:bg-orange-100 hover:text-orange-800 lg:top-1/2 lg:-left-12 lg:m-0 lg:translate-x-0 lg:-translate-y-1/2 xl:-left-16" />
							<CarouselNext className="-top-2.5 right-0 ml-auto -translate-y-full border-orange-300 bg-orange-50 text-orange-700 shadow-sm hover:border-orange-400 hover:bg-orange-100 hover:text-orange-800 lg:top-1/2 lg:-right-12 lg:m-0 lg:-translate-y-1/2 xl:-right-16" />
						</Carousel>

						<div className="mt-6 flex items-center justify-center gap-2">
							{Array.from({ length: count }, (_, i) => i + 1).map((snap) => (
								<div
									className={cn(
										"h-2 w-2 rounded-full",
										current === snap ? "bg-primary" : "bg-primary/20",
									)}
									key={`dot-${snap}`}
								/>
							))}
						</div>
					</FadeIn>
				</div>
			</div>
		</section>
	);
}
