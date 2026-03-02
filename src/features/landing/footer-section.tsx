import { Link } from "@tanstack/react-router";

export function FooterSection() {
	return (
		<footer className="border-t border-slate-100 bg-white">
			<div className="mx-auto flex w-full max-w-7xl flex-col gap-16 px-6 py-16 lg:px-8">
				<div className="grid grid-cols-1 md:grid-cols-4 gap-12 md:gap-8">
					<div className="md:col-span-2">
						<Link
							to="/"
							className="group flex items-center gap-2 text-2xl font-black tracking-tighter text-slate-900 transition-colors hover:text-rose-600"
						>
							<span className="flex h-8 w-8 items-center justify-center rounded-lg bg-rose-600 text-white transition-transform group-hover:rotate-12">
								D
							</span>
							DinerzFlow
						</Link>
						<p className="mt-6 text-base leading-7 text-slate-600 max-w-sm font-medium">
							The modern operations platform built exclusively for the food and
							beverage industry. Streamline your service, from hostess stand to
							kitchen.
						</p>
						<div className="mt-8 flex gap-6">
							{/* Social links could go here */}
						</div>
					</div>

					<div>
						<h3 className="text-xs font-black uppercase tracking-[0.2em] text-slate-400 mb-6">
							Product
						</h3>
						<ul className="space-y-4">
							{[
								["Problem", "#problem"],
								["Solution", "#solution"],
								["Industries", "#industries"],
								["Testimonials", "#testimonials"],
								["FAQs", "#faqs"],
							].map(([name, href]) => (
								<li key={name}>
									<a
										href={href}
										className="text-sm font-bold text-slate-600 hover:text-rose-600 transition-colors"
									>
										{name}
									</a>
								</li>
							))}
						</ul>
					</div>

					<div>
						<h3 className="text-xs font-black uppercase tracking-[0.2em] text-slate-400 mb-6">
							Company
						</h3>
						<ul className="space-y-4">
							<li>
								<Link
									to="/dashboard"
									className="text-sm font-bold text-slate-600 hover:text-rose-600 transition-colors"
								>
									Dashboard
								</Link>
							</li>
							<li>
								<a
									href="mailto:support@dinerzflow.com"
									className="text-sm font-bold text-slate-600 hover:text-rose-600 transition-colors"
								>
									Support
								</a>
							</li>
						</ul>
					</div>
				</div>

				<div className="flex flex-col justify-between gap-6 border-t border-slate-200 pt-8 text-sm font-bold text-slate-400 uppercase tracking-widest sm:flex-row sm:items-center">
					<p>© {new Date().getFullYear()} DinerzFlow. All rights reserved.</p>
					<div className="flex items-center gap-10">
						<a
							href="#privacy"
							className="hover:text-rose-600 transition-colors"
						>
							Privacy Policy
						</a>
						<a href="#terms" className="hover:text-rose-600 transition-colors">
							Terms of Service
						</a>
					</div>
				</div>
			</div>
		</footer>
	);
}
