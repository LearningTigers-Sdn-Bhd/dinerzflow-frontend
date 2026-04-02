import { HeartHandshake, TrendingUp, Zap } from "lucide-react";
import { SolutionCard } from "./components/solution-card";

export function TheSolutionSection() {
	return (
		<section
			id="solution"
			className="py-24 sm:py-32 bg-white relative overflow-hidden"
		>
			{/* Decorative background blur */}
			<div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-rose-200/20 blur-[120px] rounded-full pointer-events-none" />

			<div className="mx-auto max-w-7xl px-6 lg:px-8 relative z-10">
				{/* Section Header */}
				<div className="mb-16 md:mb-24 flex flex-col items-center text-center">
					<div className="mb-6 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 ring-1 ring-slate-900/5 shadow-sm">
						<span className="h-2 w-2 rounded-full bg-rose-500 animate-pulse" />
						<span className="text-sm font-semibold tracking-wide text-slate-800 uppercase">
							The Solution
						</span>
					</div>
					<h2 className="text-4xl sm:text-6xl font-black tracking-tighter text-slate-900 uppercase leading-[1.1]">
						Bring Order to <br />
						<span className="text-rose-600">The Chaos.</span>
					</h2>
					<p className="mt-6 max-w-2xl text-lg sm:text-xl text-slate-600 font-medium">
						DinerzFlow isn't just software—it's your digital maitre d',
						expeditor, and manager all in one. Turn chaos into a perfectly
						choreographed service.
					</p>
				</div>

				{/* Bento Grid */}
				<div className="grid grid-cols-1 md:grid-cols-3 gap-6">
					{/* Bento Item 1: Large Span */}
					<SolutionCard
						variant="rose"
						className="md:col-span-2"
						icon={Zap}
						metric="CORE METRIC"
						title="Faster Table Turnarounds"
						description="Instant updates mean servers know the second a table is ready. Guests get seated faster, leading to more covers per shift without feeling rushed."
					/>

					{/* Bento Item 2: Soft Orange */}
					<SolutionCard
						variant="orange"
						icon={HeartHandshake}
						title="Happier, Relaxed Staff"
						description="Eliminate shouting and confusion. A single source of truth lets your team focus on hospitality."
					/>

					{/* Bento Item 3: Deep Contrast */}
					<SolutionCard
						variant="dark"
						icon={TrendingUp}
						title="Increased Revenue"
						description="More tables turned + happier guests + fewer comps due to errors = a healthier bottom line."
					/>

					{/* Bento Item 4: Callout / Image integration (Spans 2 columns on bottom) */}
					<SolutionCard
						variant="white"
						className="md:col-span-2"
						icon={Zap}
						title="Turn One-Time Diners into Lifelong Fans"
						description="DinerzFlow captures guest data automatically and distributes vouchers that actually get used. Drive repeat visits with a loyalty system that runs itself."
						actionLabel="See how it works"
						image="https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&q=80&w=800&h=600"
					/>
				</div>
			</div>
		</section>
	);
}
