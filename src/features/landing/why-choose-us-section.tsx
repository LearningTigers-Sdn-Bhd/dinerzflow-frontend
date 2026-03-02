import { BarChart3, LayoutDashboard, Smartphone, WifiOff } from "lucide-react";

export function WhyChooseUsSection() {
	const features = [
		{
			title: "Real-Time Floor Map Sync",
			description:
				"Visualize your entire dining room instantly. Drag and drop tables, split parties, and see exact wait times automatically synced across all devices.",
			icon: LayoutDashboard,
		},
		{
			title: "Offline-First Architecture",
			description:
				"Internet goes down on a busy Friday night? DinerzFlow keeps running locally and syncs back up the moment connection is restored.",
			icon: WifiOff,
		},
		{
			title: "Robust Analytics & Reporting",
			description:
				"Know your most profitable items, busiest hours, and staff performance with easy-to-read dashboards that help you make better business decisions.",
			icon: BarChart3,
		},
		{
			title: "Intuitive UI Built for Speed",
			description:
				"Minimal taps required. High contrast, large touch targets, and a workflow designed for the chaos of a busy rush.",
			icon: Smartphone,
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
