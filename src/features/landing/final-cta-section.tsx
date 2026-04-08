import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { SiWhatsapp } from "react-icons/si";
import { FadeIn, Interactive } from "@/components/motion";

export function FinalCtaSection() {
	return (
		<section className="relative overflow-hidden py-24 pt-20 sm:py-32">
			<div className="px-6 lg:px-8 relative z-10">
				<div className="mx-auto max-w-4xl text-center">
					<FadeIn direction="up" viewportOnce={false}>
						<h2 className="text-4xl sm:text-7xl font-black tracking-tighter text-white uppercase leading-[1.1] mb-8 text-balance">
							Ready to Turn One-Time <br />
							<span className="text-transparent bg-clip-text bg-gradient-to-r from-rose-500 to-orange-400">
								Customers Into Regulars?
							</span>
						</h2>
					</FadeIn>
					<FadeIn direction="up" delay={0.1} viewportOnce={false}>
						<p className="mx-auto mt-6 max-w-2xl text-lg sm:text-xl leading-relaxed text-slate-400 font-medium text-balance">
							Stop relying on luck, walk-ins, and inconsistent traffic.
							<br />
							Start building a system that works for you - every day.
						</p>
					</FadeIn>

					<FadeIn
						direction="up"
						delay={0.2}
						viewportOnce={false}
						className="mt-12 flex flex-col sm:flex-row items-center justify-center gap-6"
					>
						<Interactive>
							<Link
								to="/dashboard"
								className="relative inline-flex items-center justify-center rounded-full bg-rose-600 px-6 py-3.5 text-base font-bold text-white shadow-[0_20px_50px_rgba(225,29,72,0.3)] hover:bg-rose-500 transition-all duration-500 group hover:-translate-x-1 overflow-hidden sm:px-10 sm:py-5 sm:text-lg"
							>
								<span className="relative z-10 flex items-center gap-2">
									Book a Free Demo
									<ArrowRight className="h-5 w-5 group-hover:translate-x-1 transition-transform" />
								</span>
								<div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:animate-[shimmer_2s_infinite]" />
							</Link>
						</Interactive>

						<Interactive>
							<a
								href="https://wa.me/"
								className="inline-flex items-center justify-center text-base font-bold text-white hover:text-green-400 transition-colors py-3.5 px-6 border border-slate-700 rounded-full hover:border-green-900/50 hover:bg-green-950/20 group sm:px-10 sm:py-5 sm:text-lg min-w-[232px]"
							>
								<SiWhatsapp className="mr-2 h-5 w-5 text-slate-400 group-hover:text-green-400 transition-colors" />
								Talk to Us on WhatsApp
							</a>
						</Interactive>
					</FadeIn>

					<FadeIn direction="up" delay={0.3} viewportOnce={false}>
						<p className="mt-14 md:mt-20 text-sm font-bold text-slate-400 uppercase tracking-wider underline underline-offset-4 decoration-2 text-balance">
							Limited onboarding slots available for early restaurants.
						</p>
					</FadeIn>
				</div>
			</div>
		</section>
	);
}
