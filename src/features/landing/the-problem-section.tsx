import { AlertTriangle, ClockAlert, UsersRound } from "lucide-react";
import { ProblemCard } from "@/components/landing/problem-card";
import { ScratchingHead } from "@/components/landing/scratching-head";

export function TheProblemSection() {
	return (
		<section
			id="problem"
			className="py-24 bg-slate-50 sm:py-32 relative overflow-hidden"
		>
			{/* Decorative background elements */}
			<div className="absolute top-0 right-0 -translate-y-12 translate-x-1/3">
				<div className="w-96 h-96 bg-rose-200/20 rounded-full blur-3xl" />
			</div>

			<div className="mx-auto max-w-7xl px-6 lg:px-8 relative z-10">
				<div className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-24 items-center">
					{/* Left Column */}
					<div className="max-w-xl">
						<h2 className="text-base font-semibold leading-7 text-rose-600 uppercase tracking-wider">
							Common Problems
						</h2>
						<p className="mt-2 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
							Running a restaurant shouldn't feel like putting out fires.
						</p>
						<p className="mt-6 text-lg leading-8 text-slate-600">
							Lost tickets, comped meals from miscommunication, and angry guests
							waiting at the door. You're losing money and burning out your
							staff because your current systems don't talk to each other.
						</p>

						{/* Abstract/Scratching head SVG illustration */}
						<div className="mt-12 relative w-full h-64 sm:h-80 flex items-center justify-center">
							<ScratchingHead className="w-full h-full max-w-sm drop-shadow-xl" />
						</div>
					</div>

					{/* Right Column - Redesigned Cards */}
					<div className="flex flex-col gap-10 lg:gap-8 pb-4">
						<ProblemCard
							index={1}
							title="Lost & Missed Orders"
							description="Paper tickets fall, printers jam, and miscommunication between FOH and BOH leads to comped meals. Every lost ticket eats directly into your margin."
							icon={AlertTriangle}
							iconClassName="text-rose-600"
						/>
						<ProblemCard
							index={2}
							title="Table Management Chaos"
							description="Guests crowding the doorway while tables sit unbussed. Without a real-time sync between the hostess stand and servers, you're leaving money on the table."
							icon={ClockAlert}
							iconClassName="text-orange-600"
							offset={true}
						/>
						<ProblemCard
							index={3}
							title="Overwhelmed Staff"
							description="High turnover is crushing the industry. Poor systems create a stressful environment where your best people burn out and leave for easier jobs."
							icon={UsersRound}
							iconClassName="text-red-600"
						/>
					</div>
				</div>
			</div>
		</section>
	);
}
