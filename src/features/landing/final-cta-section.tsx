import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";

export function FinalCtaSection() {
	return (
		<section className="bg-slate-900 relative overflow-hidden isolate py-24 sm:py-32">
			{/* High-impact Gradient Background */}
			<div className="absolute inset-0 z-0">
				<div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_50%_50%,#e11d48,transparent_70%)] opacity-20" />
				<div className="absolute -top-24 -left-24 w-96 h-96 bg-rose-600 rounded-full blur-[120px] opacity-20 animate-pulse" />
				<div className="absolute -bottom-24 -right-24 w-96 h-96 bg-orange-600 rounded-full blur-[120px] opacity-20 animate-pulse transition-all duration-1000 delay-500" />
			</div>

			<div className="px-6 lg:px-8 relative z-10">
				<div className="mx-auto max-w-4xl text-center">
					<h2 className="text-4xl sm:text-7xl font-black tracking-tighter text-white uppercase leading-[1.1] mb-8">
						Ready to Transform <br />
						<span className="text-transparent bg-clip-text bg-gradient-to-r from-rose-500 to-orange-400">
							Your Service?
						</span>
					</h2>
					<p className="mx-auto mt-6 max-w-2xl text-lg sm:text-xl leading-relaxed text-slate-400 font-medium">
						Stop fighting with your point-of-sale system. Join thousands of
						restaurants who run smoother, faster, and more profitably with
						DinerzFlow.
					</p>

					<div className="mt-12 flex flex-col sm:flex-row items-center justify-center gap-6">
						<Link
							to="/dashboard"
							className="relative inline-flex items-center justify-center rounded-full bg-rose-600 px-10 py-5 text-lg font-bold text-white shadow-[0_20px_50px_rgba(225,29,72,0.3)] hover:bg-rose-500 transition-all duration-500 group hover:-translate-y-1 overflow-hidden"
						>
							<span className="relative z-10 flex items-center gap-2">
								Start Your Free Trial
								<ArrowRight className="h-5 w-5 group-hover:translate-x-1 transition-transform" />
							</span>
							<div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:animate-[shimmer_2s_infinite]" />
						</Link>

						<a
							href="#demo"
							className="text-lg font-bold text-white hover:text-rose-400 transition-colors py-5 px-10 border border-slate-700 rounded-full hover:border-rose-900/50 hover:bg-rose-950/20"
						>
							Talk to Sales{" "}
							<span className="ml-1 opacity-50 group-hover:opacity-100 transition-opacity">
								→
							</span>
						</a>
					</div>

					<p className="mt-10 text-sm font-mono text-slate-500 tracking-widest uppercase">
						No credit card required • 14-day free trial • Cancel anytime
					</p>
				</div>
			</div>
		</section>
	);
}
