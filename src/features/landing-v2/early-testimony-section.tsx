import * as React from "react";
import { FadeIn } from "@/components/motion/fade-in";
import {
	Carousel,
	type CarouselApi,
	CarouselContent,
	CarouselItem,
	CarouselNext,
	CarouselPrevious,
} from "@/components/ui/carousel";
import { cn } from "@/lib/utils";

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
];

export function EarlyTestimonySection() {
	const [api, setApi] = React.useState<CarouselApi | null>(null);
	const [current, setCurrent] = React.useState(0);

	React.useEffect(() => {
		if (!api) return;
		setCurrent(api.selectedScrollSnap() + 1);
		api.on("select", () => {
			setCurrent(api.selectedScrollSnap() + 1);
		});
	}, [api]);

	return (
		<section
			id="testimonials"
			className="relative overflow-hidden border-slate-200 border-t bg-[#faf9f8] py-24 sm:py-32"
		>
			<div className="mx-auto max-w-7xl px-6 lg:px-8">
				<div className="mb-24 items-start lg:grid lg:grid-cols-12 lg:gap-16">
					<div className="lg:col-span-6">
						<FadeIn direction="down" className="mb-6">
							<span className="font-bold font-sans text-rose-600 text-xs uppercase tracking-[0.3em]">
								Early Partner Results
							</span>
						</FadeIn>
						<FadeIn direction="up" delay={0.1}>
							<h2 className="font-serif text-5xl text-slate-900 leading-[1] tracking-tight sm:text-7xl">
								Built for <span className="italic">Real</span> <br />
								Challenges.
							</h2>
						</FadeIn>
					</div>
					<div className="mt-10 lg:col-span-6 lg:mt-0 lg:border-slate-200 lg:border-l lg:pl-16">
						<div className="space-y-8">
							<p className="mb-6 font-bold font-sans text-rose-600 text-xs uppercase tracking-widest underline decoration-1 underline-offset-8 opacity-50">
								Disclaimer
							</p>
							<p className="font-serif text-slate-600 text-xl italic leading-relaxed">
								"We are currently rolling out with selected restaurants.
								Outcomes vary by location, offer strategy, and response
								workflow. Performance depends on execution consistency."
							</p>
							<ul className="space-y-4 pt-4">
								{[
									"Early metrics are directional",
									"Staffing responsiveness matters",
									"Refining flows together",
								].map((bullet) => (
									<li
										key={bullet}
										className="flex items-center gap-4 font-bold font-sans text-[10px] text-slate-400 uppercase tracking-widest"
									>
										<div className="h-1 w-1 rounded-full bg-slate-300" />
										{bullet}
									</li>
								))}
							</ul>
						</div>
					</div>
				</div>

				<FadeIn direction="up" delay={0.3}>
					<Carousel
						opts={{ align: "start" }}
						setApi={setApi}
						className="relative"
					>
						<CarouselContent className="items-stretch">
							{testimonials.map(({ name, avatar, role, testimonial }) => (
								<CarouselItem key={name} className="md:basis-1/2 lg:basis-1/2">
									<div className="relative flex h-full flex-col border border-slate-200 bg-white p-12 transition-all duration-500 hover:border-slate-900">
										<span className="absolute top-8 left-8 -z-0 font-serif text-6xl text-slate-100 italic">
											“
										</span>
										<div className="relative z-10 flex h-full flex-col">
											<p className="mb-12 grow font-serif text-2xl text-slate-900 italic leading-relaxed">
												{testimonial}
											</p>
											<div className="mt-auto flex items-center gap-6 border-slate-50 border-t pt-8">
												<img
													src={avatar}
													alt={name}
													className="h-14 w-14 grayscale transition-all group-hover:grayscale-0"
												/>
												<div>
													<p className="font-bold font-sans text-slate-900 text-sm uppercase tracking-wider">
														{name}
													</p>
													<p className="font-serif text-slate-500 text-sm italic">
														{role}
													</p>
												</div>
											</div>
										</div>
									</div>
								</CarouselItem>
							))}
						</CarouselContent>

						<div className="absolute right-0 -bottom-20 left-0 flex items-center justify-between">
							<div className="flex gap-2">
								{api?.scrollSnapList().map((_, i) => (
									<div
										key={`snap-dot-${testimonials[i]?.name ?? i}`}
										className={cn(
											"h-1 w-8 transition-all",
											current === i + 1 ? "bg-rose-600" : "bg-slate-200",
										)}
									/>
								))}
							</div>
							<div className="flex gap-4">
								<CarouselPrevious className="static h-12 w-12 translate-y-0 rounded-none border-slate-900 bg-white text-slate-900 transition-all hover:bg-slate-900 hover:text-white" />
								<CarouselNext className="static h-12 w-12 translate-y-0 rounded-none border-slate-900 bg-white text-slate-900 transition-all hover:bg-slate-900 hover:text-white" />
							</div>
						</div>
					</Carousel>
				</FadeIn>
			</div>
		</section>
	);
}
