import { Link } from "@tanstack/react-router";
import { Image } from "@unpic/react";
import { ArrowRight, HeartHandshake, PlayCircle } from "lucide-react";
import { FadeIn, Interactive } from "@/components/motion";

export function HeroSection() {
	return (
		<section className="relative flex min-h-screen flex-col justify-center overflow-hidden bg-white pt-20 pb-20 lg:pt-0">
			<div className="absolute inset-x-0 -top-40 -z-10 transform-gpu overflow-hidden blur-3xl sm:-top-80">
				<div
					className="relative left-[calc(50%-11rem)] aspect-[1155/678] w-[36.125rem] -translate-x-1/2 rotate-[30deg] bg-gradient-to-tr from-rose-200 to-rose-400 opacity-20 sm:left-[calc(50%-30rem)] sm:w-[72.1875rem]"
					style={{
						clipPath:
							"polygon(74.1% 44.1%, 100% 61.6%, 97.5% 26.9%, 85.5% 0.1%, 80.7% 2%, 72.5% 32.5%, 60.2% 62.4%, 52.4% 68.1%, 47.5% 58.3%, 45.2% 34.5%, 27.5% 76.7%, 0.1% 64.9%, 17.9% 100%, 27.6% 76.8%, 76.1% 97.7%, 74.1% 44.1%)",
					}}
				/>
			</div>

			<div className="mx-auto max-w-7xl px-6 lg:px-8">
				<div className="items-center lg:grid lg:grid-cols-12 lg:gap-16">
					<div className="text-center lg:col-span-6 lg:text-left">
						<FadeIn
							direction="down"
							distance={10}
							className="mb-6 inline-flex items-center rounded-full bg-rose-50 px-3 py-1 font-semibold text-rose-600 text-sm ring-1 ring-rose-600/20 ring-inset"
						>
							<span className="mr-2 flex h-2 w-2 animate-pulse rounded-full bg-rose-600" />
							Revenue Growth Engine for Restaurants
						</FadeIn>
						<FadeIn
							direction="up"
							delay={0.1}
							className="block font-extrabold text-5xl text-slate-900 tracking-tight sm:text-7xl lg:text-6xl xl:text-7xl"
						>
							<h1>
								Stop Losing Customers After{" "}
								<span className="bg-gradient-to-r from-rose-600 to-orange-500 bg-clip-text text-transparent">
									Their First Visit
								</span>
							</h1>
						</FadeIn>
						<FadeIn
							direction="up"
							delay={0.2}
							className="mx-auto mt-6 max-w-2xl font-medium text-lg text-slate-600 leading-8 lg:mx-0"
						>
							<p>
								DinerzFlow helps you capture every diner, fill your tables, and
								bring customers back automatically using WhatsApp—the platform
								they already use daily.
							</p>
						</FadeIn>

						<div className="mt-10 flex flex-col items-center gap-4 lg:items-start">
							<FadeIn
								direction="up"
								delay={0.3}
								className="flex flex-col items-center justify-center gap-4 sm:flex-row lg:justify-start"
							>
								<Interactive className="w-full sm:w-auto">
									<Link
										to="/dashboard"
										className="group inline-flex w-full items-center justify-center rounded-full bg-rose-600 px-8 py-4 font-semibold text-base text-white shadow-lg shadow-rose-600/20 transition-all hover:bg-rose-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-rose-600 focus-visible:outline-offset-2"
									>
										Book a Free Demo
										<ArrowRight className="ml-2 h-5 w-5 transition-transform group-hover:translate-x-1" />
									</Link>
								</Interactive>
								<Interactive className="w-full sm:w-auto">
									<a
										href="#see-in-action"
										className="group inline-flex w-full items-center justify-center rounded-full border border-slate-200 bg-white px-8 py-4 font-semibold text-base text-slate-900 transition-all hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
									>
										<PlayCircle className="mr-2 h-5 w-5 text-slate-400 transition-colors group-hover:text-rose-600" />
										See How It Works
									</a>
								</Interactive>
							</FadeIn>
							<FadeIn
								direction="up"
								delay={0.4}
								className="mt-2 font-bold text-slate-400 text-sm uppercase tracking-tight"
							>
								No more missed enquiries • No more empty weekdays • No more
								guessing
							</FadeIn>
						</div>

						<FadeIn direction="up" delay={0.5} className="mt-10">
							<div className="flex items-center justify-center gap-x-6 text-slate-500 text-sm lg:justify-start">
								<div className="flex -space-x-2">
									<img
										className="inline-block h-8 w-8 rounded-full ring-2 ring-white"
										src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?fit=facearea&facepad=2&w=256&h=256&q=80"
										alt="Restaurant Owner"
									/>
									<img
										className="inline-block h-8 w-8 rounded-full ring-2 ring-white"
										src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?fit=facearea&facepad=2&w=256&h=256&q=80"
										alt="F&B Manager"
									/>
									<img
										className="inline-block h-8 w-8 rounded-full ring-2 ring-white"
										src="https://images.unsplash.com/photo-1438761681033-6461ffad8d80?fit=facearea&facepad=2&w=256&h=256&q=80"
										alt="Cafe Owner"
									/>
								</div>
								<p className="font-medium">Trusted by 100+ restaurants</p>
							</div>
						</FadeIn>
					</div>

					<div className="relative mt-16 lg:col-span-6 lg:mt-0">
						<FadeIn direction="none" delay={0.3} distance={0} duration={1}>
							<div className="absolute -inset-2 rounded-[2.5rem] bg-gradient-to-r from-rose-100 to-orange-100 opacity-50 blur-2xl" />
							<div className="relative overflow-hidden rounded-[2rem] bg-white shadow-2xl ring-1 ring-slate-900/10">
								<Image
									src="https://images.unsplash.com/photo-1552566626-52f8b828add9?q=80&w=2000&auto=format&fit=crop"
									layout="fullWidth"
									alt="Restaurant staff managing orders"
									className="w-full rounded-[2rem] object-cover"
									priority
								/>
								{/* Floating UI element */}
								<FadeIn
									direction="up"
									delay={1}
									distance={20}
									className="absolute right-6 bottom-6 left-6 z-20 flex items-center gap-4 rounded-2xl border border-white/50 bg-white/90 p-4 shadow-xl backdrop-blur-md"
								>
									<div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-rose-100">
										<HeartHandshake className="h-6 w-6 text-rose-600" />
									</div>
									<div>
										<p className="font-semibold text-slate-900 text-sm">
											New customer captured!
										</p>
										<p className="text-slate-500 text-xs">
											Automated welcome voucher sent via WhatsApp
										</p>
									</div>
								</FadeIn>
							</div>
						</FadeIn>
					</div>
				</div>
			</div>
		</section>
	);
}
