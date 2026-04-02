import {
	BarChart3,
	HeartHandshake,
	LayoutDashboard,
	MessageSquare,
} from "lucide-react";

export function WhyChooseUsSection() {
	const features = [
		{
			title: "Intelligent Seating Engine",
			description:
				"Our logic-driven reservation system doesn't just check capacity—it uses a best-fit algorithm to maximize your floor's efficiency. It even suggests adjacent tables for larger groups, all while keeping your floor map perfectly synced.",
			icon: LayoutDashboard,
		},
		{
			title: "WhatsApp-Native Guest Experience",
			description:
				"Our entire restaurant management suite is architected to power seamless WhatsApp interactions. Automate bookings, confirmations, and updates through the platform your guests already use and love.",
			icon: MessageSquare,
		},
		{
			title: "Robust Analytics & Reporting",
			description:
				"Know your most profitable items, busiest hours, and staff performance with easy-to-read dashboards that help you make better business decisions.",
			icon: BarChart3,
		},
		{
			title: "Seamless Loyalty Ecosystem",
			description:
				"From birthdays to festive days, our system uses guest profiles to reward your best customers. It builds a dedicated following for your restaurant through automated, personalized vouchers that drive repeat visits.",
			icon: HeartHandshake,
		},
	];

	return (
		<section
			id="why-choose-us"
			className="bg-slate-50 py-24 sm:py-32 relative overflow-hidden"
		>
			<div className="mx-auto max-w-7xl px-6 lg:px-8 relative z-10">
				<div className="mx-auto max-w-2xl sm:text-center mb-16 md:mb-24">
					<h2 className="text-base font-semibold leading-7 text-rose-600 uppercase tracking-widest">
						Why DinerzFlow?
					</h2>
					<p className="mt-2 text-4xl font-black tracking-tighter text-slate-900 sm:text-5xl uppercase leading-tight">
						Built by <span className="text-rose-600">Restaurateurs</span>,{" "}
						<br />
						for Restaurateurs.
					</p>
					<p className="mt-6 text-lg leading-8 text-slate-600 font-medium">
						We know the specific pain points of running a service. That's why
						we've engineered every feature to solve real operational
						bottlenecks.
					</p>
				</div>
				<div className="mx-auto max-w-2xl lg:max-w-none">
					<dl className="grid grid-cols-1 gap-12 sm:grid-cols-2 lg:grid-cols-2">
						{features.map((feature) => (
							<div
								key={feature.title}
								className="relative group p-8 bg-white rounded-3xl border border-slate-100 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_30px_60px_-15px_rgba(0,0,0,0.08)] transition-all duration-700"
							>
								<dt className="flex items-center gap-4 text-xl font-black uppercase tracking-tighter text-slate-900 mb-4">
									<div className="flex h-12 w-12 items-center justify-center rounded-xl bg-rose-50 text-rose-600 ring-1 ring-inset ring-rose-600/10 transition-transform duration-500 group-hover:scale-110">
										<feature.icon className="h-6 w-6" aria-hidden="true" />
									</div>
									{feature.title}
								</dt>
								<dd className="text-lg leading-relaxed text-slate-600 font-medium">
									{feature.description}
								</dd>
							</div>
						))}
					</dl>
				</div>
			</div>
		</section>
	);
}
