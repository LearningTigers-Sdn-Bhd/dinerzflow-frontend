import { Play, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { FadeIn } from "@/components/motion";
import { HowItWorkCard } from "./components/how-it-work-card";

export function HowItWorksSection() {
	const [isOpen, setIsOpen] = useState(false);

	const steps = [
		"Customer scans QR or messages your WhatsApp",
		"DinerzFlow captures their details automatically",
		"Booking or interaction happens instantly",
		"System sends follow-ups, offers, or reminders",
		"Customer returns again",
	];

	return (
		<section
			id="how-it-works"
			className="border-slate-50 border-t bg-white py-24 pt-20 sm:py-32"
		>
			<div className="mx-auto max-w-7xl px-6 lg:px-8">
				<div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-3 lg:items-stretch lg:gap-20">
					{/* Column 1: Card (Col Span 1) */}
					<FadeIn
						direction="up"
						viewportOnce={false}
						className="order-2 lg:order-1 lg:col-span-1 lg:h-full"
					>
						<HowItWorkCard
							title="How It Works"
							description="We automate the entire journey from the moment they sit down to the moment they return."
							className="lg:h-full"
							features={steps}
							summary="Everything runs where your customers are: WhatsApp."
							onActionClick={() => setIsOpen(true)}
						/>
					</FadeIn>

					{/* Column 2-3: Title + Placeholder (Col Span 2) */}
					<div className="order-1 space-y-10 lg:order-2 lg:col-span-2">
						<FadeIn direction="up" delay={0.1} viewportOnce={false}>
							<h2 className="mb-4 text-balance font-black text-4xl text-slate-900 uppercase leading-[1.1] tracking-tighter sm:text-5xl">
								From First Visit <br />
								to <span className="text-rose-600">Repeat Customer.</span>
							</h2>
							<p className="font-medium text-lg text-slate-600">
								You build a growing customer base — on autopilot.
							</p>
						</FadeIn>

						{/* Placeholder - Hidden on Mobile */}
						<FadeIn
							direction="up"
							delay={0.2}
							viewportOnce={false}
							className="hidden lg:block"
						>
							<div className="relative aspect-[16/10] overflow-hidden rounded-md border border-slate-200 shadow-xl">
								<img
									src="https://unsplash.com/photos/OO39PfTUhJ0/download?force=true&w=1600"
									alt="Customer scanning with mobile phone"
									className="h-full w-full object-cover"
								/>
								<div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-slate-900/25 to-transparent" />

								{/*
								<div className="absolute inset-0 flex items-center justify-center">
									<Interactive
										className="text-center group cursor-pointer"
										onClick={() => setIsOpen(true)}
									>
										<div className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-rose-600 text-white shadow-xl shadow-rose-600/35 transition-transform duration-500 group-hover:scale-105">
											<Play className="h-7 w-7 fill-current translate-x-0.5" />
										</div>
										<p className="mt-5 text-xl font-black uppercase tracking-tighter text-white">
											Service Automation Demo
										</p>
										<p className="mt-2 text-sm font-medium text-slate-200">
											Preview the WhatsApp customer journey
										</p>
									</Interactive>
								</div>
								*/}
							</div>
						</FadeIn>
					</div>
				</div>
			</div>

			{/* Fullscreen Dialog for Mobile */}
			<AnimatePresence>
				{isOpen && (
					<div className="fixed inset-0 z-[100] lg:hidden">
						<motion.div
							initial={{ opacity: 0 }}
							animate={{ opacity: 1 }}
							exit={{ opacity: 0 }}
							transition={{ duration: 0.2 }}
							className="absolute inset-0 bg-slate-950/60"
							onClick={() => setIsOpen(false)}
						/>

						<motion.div
							initial={{ y: "100%" }}
							animate={{ y: 0 }}
							exit={{ y: "100%" }}
							transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
							className="absolute inset-0 flex flex-col bg-slate-900"
						>
							<div className="flex items-center justify-between border-white/10 border-b p-6">
								<h3 className="font-black text-white text-xl uppercase tracking-tighter">
									In Action
								</h3>
								<button
									type="button"
									onClick={() => setIsOpen(false)}
									className="flex h-12 w-12 items-center justify-center rounded-full bg-white/10 text-white"
								>
									<X className="h-6 w-6" />
								</button>
							</div>
							<div className="flex flex-1 items-center justify-center p-8 text-center">
								<div className="space-y-6">
									<div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-rose-600 shadow-2xl shadow-rose-600/40">
										<Play className="h-10 w-10 fill-current text-white" />
									</div>
									<p className="mx-auto max-w-xs font-medium text-lg text-white">
										Demo video/interface showing the WhatsApp flow will play
										here.
									</p>
								</div>
							</div>
						</motion.div>
					</div>
				)}
			</AnimatePresence>
		</section>
	);
}
