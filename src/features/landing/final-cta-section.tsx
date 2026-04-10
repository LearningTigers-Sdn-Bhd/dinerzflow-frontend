import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { SiWhatsapp } from "react-icons/si";
import { FadeIn, Interactive } from "@/components/motion";

export function FinalCtaSection() {
	return (
		<section className="relative overflow-hidden py-24 pt-20 sm:py-32">
			<div className="relative z-10 px-6 lg:px-8">
				<div className="mx-auto max-w-4xl text-center">
					<FadeIn direction="up" viewportOnce={false}>
						<h2 className="mb-8 text-balance font-black text-4xl text-white uppercase leading-[1.1] tracking-tighter sm:text-7xl">
							Ready to Turn One-Time <br />
							<span className="bg-gradient-to-r from-rose-500 to-orange-400 bg-clip-text text-transparent">
								Customers Into Regulars?
							</span>
						</h2>
					</FadeIn>
					<FadeIn direction="up" delay={0.1} viewportOnce={false}>
						<p className="mx-auto mt-6 max-w-2xl text-balance font-medium text-lg text-slate-400 leading-relaxed sm:text-xl">
							Stop relying on luck, walk-ins, and inconsistent traffic.
							<br />
							Start building a system that works for you - every day.
						</p>
					</FadeIn>

					<FadeIn
						direction="up"
						delay={0.2}
						viewportOnce={false}
						className="mt-12 flex flex-col items-center justify-center gap-6 sm:flex-row"
					>
						<Interactive>
							<Link
								to="/dashboard"
								className="group relative inline-flex items-center justify-center overflow-hidden rounded-full bg-rose-600 px-6 py-3.5 font-bold text-base text-white shadow-[0_20px_50px_rgba(225,29,72,0.3)] transition-all duration-500 hover:-translate-x-1 hover:bg-rose-500 sm:px-10 sm:py-5 sm:text-lg"
							>
								<span className="relative z-10 flex items-center gap-2">
									Book a Free Demo
									<ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
								</span>
								<div className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/10 to-transparent group-hover:animate-[shimmer_2s_infinite]" />
							</Link>
						</Interactive>

						<Interactive>
							<a
								href="https://wa.me/"
								className="group inline-flex min-w-[232px] items-center justify-center rounded-full border border-slate-700 px-6 py-3.5 font-bold text-base text-white transition-colors hover:border-green-900/50 hover:bg-green-950/20 hover:text-green-400 sm:px-10 sm:py-5 sm:text-lg"
							>
								<SiWhatsapp className="mr-2 h-5 w-5 text-slate-400 transition-colors group-hover:text-green-400" />
								Talk to Us on WhatsApp
							</a>
						</Interactive>
					</FadeIn>

					<FadeIn direction="up" delay={0.3} viewportOnce={false}>
						<p className="mt-14 text-balance font-bold text-slate-400 text-sm uppercase tracking-wider underline decoration-2 underline-offset-4 md:mt-20">
							Limited onboarding slots available for early restaurants.
						</p>
					</FadeIn>
				</div>
			</div>
		</section>
	);
}
