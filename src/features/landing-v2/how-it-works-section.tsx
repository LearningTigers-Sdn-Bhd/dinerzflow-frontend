import { FadeIn } from "@/components/motion/fade-in";
import { HowItWorkCard } from "./components/how-it-work-card";

const steps = [
	"Customer scans QR or messages your WhatsApp",
	"DinerzFlow captures their details automatically",
	"Booking or interaction happens instantly",
	"System sends follow-ups, offers, or reminders",
	"Customer returns again",
];

export function HowItWorksSection() {
	return (
		<section
			id="how-it-works"
			className="relative overflow-hidden border-slate-100 border-t bg-white py-24 sm:py-32"
		>
			<div className="mx-auto max-w-7xl px-6 lg:px-8">
				<div className="grid grid-cols-1 items-stretch gap-16 lg:grid-cols-12 lg:gap-24">
					{/* Left: Text & Image Content */}
					<div className="flex flex-col justify-center lg:col-span-7">
						<FadeIn direction="down" className="mb-6">
							<span className="font-bold font-sans text-rose-600 text-xs uppercase tracking-[0.3em]">
								From First Visit to Repeat
							</span>
						</FadeIn>
						<FadeIn direction="up" delay={0.1} className="mb-10">
							<h2 className="font-serif text-5xl text-slate-900 leading-[1] tracking-tight sm:text-7xl">
								Building Your <span className="italic">Loyalty Loop</span>{" "}
								<br />
								on Autopilot.
							</h2>
						</FadeIn>
						<FadeIn direction="up" delay={0.2} className="mb-16 max-w-lg">
							<p className="font-sans text-lg text-slate-600 leading-relaxed">
								You spent years perfecting your menu. We spend seconds making
								sure they come back to enjoy it again. No complex apps, no
								friction—just WhatsApp.
							</p>
						</FadeIn>

						<FadeIn direction="none" delay={0.3} className="group relative">
							<div className="absolute -top-6 -left-6 -z-10 h-full w-full border border-rose-100 transition-transform group-hover:translate-x-2 group-hover:translate-y-2" />
							<div className="relative aspect-square overflow-hidden contrast-125 lg:aspect-[4/3]">
								<img
									src="https://unsplash.com/photos/OO39PfTUhJ0/download?force=true&w=1600"
									alt="Customer scanning with mobile phone"
									className="h-full w-full object-cover transition-transform duration-1000 group-hover:scale-105"
								/>
							</div>
						</FadeIn>
					</div>

					{/* Right: Steps Card */}
					<div className="h-full lg:col-span-5">
						<FadeIn direction="up" viewportOnce={false} className="h-full">
							<HowItWorkCard
								title="The Journey"
								description="We automate the entire process from the moment they sit down to the moment they return."
								className="h-full"
								features={steps}
								summary="Everything runs where your customers are: WhatsApp."
							/>
						</FadeIn>
					</div>
				</div>
			</div>
		</section>
	);
}
