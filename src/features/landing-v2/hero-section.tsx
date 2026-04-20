import { Link } from "@tanstack/react-router";
import { Image } from "@unpic/react";
import { ArrowRight, PlayCircle } from "lucide-react";
import { FadeIn } from "@/components/motion/fade-in";
import { Interactive } from "@/components/motion/interactive";

const BACKGROUND_LINES = [
	"l1",
	"l2",
	"l3",
	"l4",
	"l5",
	"l6",
	"l7",
	"l8",
	"l9",
	"l10",
	"l11",
] as const;

export function HeroSection() {
	return (
		<section className="relative min-h-screen overflow-hidden bg-slate-950 pt-20 pb-20 lg:bg-[#faf9f8] lg:pt-14">
			{/* Mobile Background Image */}
			<div className="absolute inset-0 z-0 lg:hidden">
				<Image
					src="https://images.unsplash.com/photo-1552566626-52f8b828add9?q=80&w=1200&auto=format&fit=crop"
					layout="fullWidth"
					alt="Restaurant staff"
					className="h-full w-full object-cover opacity-30 grayscale-[30%]"
					priority
				/>
				<div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_transparent_0%,_rgba(0,0,0,0.8)_100%)]" />
				<div className="absolute inset-0 bg-gradient-to-b from-slate-950/50 via-transparent to-slate-950/80" />
			</div>

			{/* Editorial Grid Background Lines */}
			<div className="pointer-events-none absolute inset-0 z-0 flex justify-center overflow-hidden opacity-10 lg:opacity-[0.03]">
				<div className="grid h-full w-full max-w-7xl grid-cols-4 border-slate-100 border-x lg:grid-cols-12 lg:border-slate-900">
					{BACKGROUND_LINES.map((id) => (
						<div
							key={id}
							className="hidden h-full border-slate-100 border-r lg:block lg:border-slate-900"
						/>
					))}
				</div>
			</div>

			<div className="relative z-10 mx-auto max-w-7xl px-6 lg:px-8">
				<div className="grid grid-cols-1 items-start gap-x-8 gap-y-16 lg:grid-cols-12">
					{/* Left Typography Block */}
					<div className="pt-8 lg:col-span-7 lg:col-start-1 lg:pr-12">
						<FadeIn direction="down" className="mb-8">
							<p className="inline-block border-rose-400 border-b pb-4 font-bold font-sans text-rose-400 text-xs uppercase tracking-[0.2em] lg:border-rose-200 lg:text-rose-600">
								Revenue Growth Engine for Restaurants
							</p>
						</FadeIn>

						<FadeIn direction="up" delay={0.1} className="mb-10">
							<h1 className="font-serif text-6xl text-white leading-[0.95] tracking-tight sm:text-8xl lg:text-[6rem] lg:text-slate-900">
								Stop Losing
								<br />
								<span className="font-light text-slate-300 italic lg:text-slate-500">
									Customers
								</span>
								<br />
								After Their
								<br />
								<span className="relative mt-2 inline-block">
									<span className="relative z-10">First Visit.</span>
									<div className="absolute bottom-2 left-0 -z-10 h-4 w-full -rotate-1 transform bg-gradient-to-r from-rose-500 to-orange-500 lg:from-rose-200 lg:to-orange-200" />
								</span>
							</h1>
						</FadeIn>

						<FadeIn direction="up" delay={0.2} className="max-w-md">
							<p className="font-sans text-lg text-slate-300 leading-relaxed lg:text-slate-600">
								DinerzFlow helps you capture every diner, fill your tables, and
								bring customers back automatically using WhatsApp—the platform
								they already use daily.
							</p>
						</FadeIn>

						<div className="mt-14 flex flex-col items-center gap-8 sm:flex-row">
							<FadeIn direction="up" delay={0.3} className="w-full sm:w-auto">
								<Interactive className="w-full">
									<Link
										to="/dashboard"
										className="group relative flex w-full items-center justify-between gap-6 bg-white px-8 py-5 font-bold font-sans text-slate-900 text-sm uppercase tracking-widest transition-all hover:bg-rose-600 hover:text-white sm:justify-center lg:bg-slate-900 lg:text-white"
									>
										<span>Book a Demo</span>
										<ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-2" />
									</Link>
								</Interactive>
							</FadeIn>
							<FadeIn direction="up" delay={0.4} className="w-full sm:w-auto">
								<Interactive className="w-full">
									<a
										href="#see-in-action"
										className="group flex w-full items-center justify-center gap-3 border-white border-b pb-2 font-bold font-sans text-sm text-white uppercase tracking-widest transition-all hover:border-rose-400 hover:text-rose-400 lg:border-slate-900 lg:text-slate-900 lg:hover:border-rose-600 lg:hover:text-rose-600"
									>
										<PlayCircle className="h-5 w-5" />
										See How It Works
									</a>
								</Interactive>
							</FadeIn>
						</div>
					</div>

					{/* Right Asymmetrical Image Block */}
					<div className="relative mt-12 hidden lg:col-span-5 lg:col-start-8 lg:mt-0 lg:block">
						<FadeIn direction="none" delay={0.3}>
							{/* Decorative framing element */}
							<div className="absolute -top-6 -right-6 -z-10 h-full w-full border border-rose-200/50 transition-transform duration-500 group-hover:translate-x-2 group-hover:-translate-y-2" />
							<div className="absolute -bottom-8 -left-8 -z-10 h-64 w-64 rounded-full bg-rose-50 blur-3xl" />

							<div className="group relative aspect-[3/4] overflow-hidden bg-slate-100">
								<Image
									src="https://images.unsplash.com/photo-1552566626-52f8b828add9?q=80&w=1200&auto=format&fit=crop"
									layout="fullWidth"
									alt="Restaurant staff managing orders"
									className="h-full w-full object-cover contrast-125 grayscale-[20%] transition-transform duration-700 group-hover:scale-105"
									priority
								/>
								{/* Brutalist/Editorial overlay tag */}
								<div className="absolute bottom-0 left-0 border-slate-100 border-t border-r bg-white p-6 shadow-xl">
									<p className="font-serif text-4xl text-slate-900 italic">
										100+
									</p>
									<p className="mt-2 font-bold font-sans text-slate-500 text-xs uppercase tracking-widest">
										Restaurants Trust Us
									</p>
								</div>
							</div>
						</FadeIn>
					</div>
				</div>
			</div>
		</section>
	);
}
