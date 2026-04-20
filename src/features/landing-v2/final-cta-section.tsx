import { Link } from "@tanstack/react-router";
import { Image } from "@unpic/react";
import { ArrowRight } from "lucide-react";
import { SiWhatsapp } from "react-icons/si";
import { FadeIn } from "@/components/motion/fade-in";
import { Interactive } from "@/components/motion/interactive";

export function FinalCtaSection() {
	return (
		<section className="relative overflow-hidden bg-slate-950 py-24 text-white sm:py-40">
			{/* Background Image with Radial Gradient */}
			<div className="absolute inset-0 z-0">
				<Image
					src="/assets/landing/final-cta.jpg"
					layout="fullWidth"
					alt="Restaurant environment"
					className="h-full w-full object-cover opacity-40 grayscale-[20%]"
				/>
				<div className="absolute inset-0 bg-[radial-gradient(circle_at_right,_transparent_0%,_rgba(2,6,23,0.8)_60%,_rgba(2,6,23,1)_100%)]" />
				<div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-950/40 to-transparent" />
			</div>

			<div className="relative z-10 mx-auto max-w-7xl px-6 lg:px-8">
				<div className="max-w-4xl">
					<FadeIn direction="up" viewportOnce={false}>
						<h2 className="mb-12 font-serif text-5xl leading-[0.9] tracking-tight sm:text-8xl">
							Ready to Turn <br />
							<span className="text-rose-500 italic">Regulars</span> into <br />
							Your <span className="text-slate-300">Success Story?</span>
						</h2>
					</FadeIn>

					<FadeIn direction="up" delay={0.1} viewportOnce={false}>
						<p className="mb-16 max-w-2xl font-sans text-lg text-slate-400 leading-relaxed sm:text-2xl">
							Stop relying on luck and walk-ins. Build a system that brings
							customers back to your tables, every single day.
						</p>
					</FadeIn>

					<div className="flex flex-col items-center gap-8 sm:flex-row">
						<FadeIn direction="up" delay={0.2} className="w-full sm:w-auto">
							<Interactive className="w-full">
								<Link
									to="/dashboard"
									className="group flex w-full items-center justify-between gap-8 bg-white px-10 py-6 font-bold font-sans text-slate-900 text-sm uppercase tracking-[0.2em] transition-all hover:bg-rose-600 hover:text-white sm:justify-center"
								>
									<span>Book a Free Demo</span>
									<ArrowRight className="h-6 w-6 transition-transform group-hover:translate-x-2" />
								</Link>
							</Interactive>
						</FadeIn>

						<FadeIn direction="up" delay={0.3} className="w-full sm:w-auto">
							<Interactive className="w-full">
								<a
									href="https://wa.me/"
									className="group flex w-full items-center justify-center gap-4 border-slate-700 border-b-2 pb-2 font-bold font-sans text-sm text-white uppercase tracking-[0.2em] transition-all hover:border-emerald-400 hover:text-emerald-400"
								>
									<SiWhatsapp className="h-5 w-5" />
									Chat on WhatsApp
								</a>
							</Interactive>
						</FadeIn>
					</div>

					<FadeIn direction="up" delay={0.4} className="mt-20">
						<p className="font-bold font-sans text-slate-500 text-xs uppercase tracking-[0.3em]">
							Early Partner Slots Available • No Complex Setup
						</p>
					</FadeIn>
				</div>
			</div>
		</section>
	);
}
