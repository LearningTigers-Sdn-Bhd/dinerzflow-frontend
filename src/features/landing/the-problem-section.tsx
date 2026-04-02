import { Image } from "@unpic/react";
import { AlertTriangle, ClockAlert, UsersRound } from "lucide-react";
import { ProblemCard } from "./components/problem-card";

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
						<span className="text-base font-semibold leading-7 text-rose-600 uppercase tracking-wider">
							Common Problems
						</span>
						<h2 className="mt-2 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
							Running a restaurant shouldn't feel like putting out fires.
						</h2>
						<p className="mt-6 text-lg leading-8 text-slate-600">
							Lost tickets, comped meals from miscommunication, and angry guests
							waiting at the door. You're losing money and burning out your
							staff because your current systems don't talk to each other.
						</p>

						{/* Questioning illustration */}
						<div className="mt-12 relative w-full h-auto flex items-center justify-center">
							<Image
								src="/assets/landing/questioning.png"
								alt="Questioning Illustration"
								layout="constrained"
								width={400}
								height={400}
								className="w-full h-auto max-w-sm drop-shadow-xl rounded-2xl"
							/>
						</div>
					</div>

					{/* Right Column - Redesigned Cards */}
					<div className="flex flex-col gap-10 lg:gap-8 pb-4">
						<ProblemCard
							index={1}
							title="The Voucher Tracking Trap"
							description="Manual spreadsheets and paper vouchers are a recipe for fraud and confusion. Without a centralized system, you're losing revenue to expired or untracked rewards."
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
							title="The Guest Connection Gap"
							description="Your regulars are just faces in the crowd. Without integrated guest profiles, you miss every opportunity to personalize their experience and build true loyalty."
							icon={UsersRound}
							iconClassName="text-red-600"
						/>
					</div>
				</div>
			</div>
		</section>
	);
}
