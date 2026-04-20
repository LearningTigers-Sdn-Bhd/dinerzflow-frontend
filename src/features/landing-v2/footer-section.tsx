import { Link } from "@tanstack/react-router";
import { AppIcon } from "@/components/app-icon";

const LANDING_SECTION_LINKS = [
	["Problem", "problem"],
	["Solution", "solution"],
	["Impact", "business-impact"],
	["Testimonials", "testimonials"],
	["Pricing", "pricing"],
] as const;

export function FooterSection() {
	return (
		<footer className="overflow-hidden border-slate-200 border-t bg-white pt-16 sm:pt-32">
			<div className="mx-auto max-w-7xl px-6 lg:px-8">
				<div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-24">
					{/* Branding */}
					<div className="lg:col-span-5">
						<Link
							to="/"
							className="mb-8 flex items-center gap-4 transition-opacity hover:opacity-80 sm:mb-10"
						>
							<AppIcon forceTheme="light" />
						</Link>
						<p className="mb-10 max-w-sm text-justify font-sans text-lg text-slate-500 leading-relaxed sm:mb-12">
							Built for F&B in Malaysia. Delivering WhatsApp-powered automation
							with a simple setup that requires no technical skills.
						</p>
					</div>

					{/* Navigation Grid */}
					<div className="grid grid-cols-2 gap-12 sm:grid-cols-3 lg:col-span-7">
						<div>
							<h3 className="mb-8 font-bold font-sans text-[10px] text-rose-600 uppercase tracking-[0.3em]">
								Product
							</h3>
							<ul className="space-y-6">
								{LANDING_SECTION_LINKS.map(([name, hash]) => (
									<li key={name}>
										<Link
											to="/"
											hash={hash}
											className="relative font-serif text-base text-slate-600 italic transition-colors after:absolute after:-bottom-1 after:left-0 after:h-[1px] after:w-0 after:bg-rose-600 after:transition-all hover:text-rose-600 hover:after:w-full"
										>
											{name}
										</Link>
									</li>
								))}
							</ul>
						</div>

						<div>
							<h3 className="mb-8 font-bold font-sans text-[10px] text-rose-600 uppercase tracking-[0.3em]">
								Company
							</h3>
							<ul className="space-y-6">
								<li>
									<Link
										to="/dashboard"
										className="relative font-serif text-base text-slate-600 italic transition-colors after:absolute after:-bottom-1 after:left-0 after:h-[1px] after:w-0 after:bg-rose-600 after:transition-all hover:text-rose-600 hover:after:w-full"
									>
										Dashboard
									</Link>
								</li>
								<li>
									<a
										href="mailto:support@dinerzflow.com"
										className="relative font-serif text-base text-slate-600 italic transition-colors after:absolute after:-bottom-1 after:left-0 after:h-[1px] after:w-0 after:bg-rose-600 after:transition-all hover:text-rose-600 hover:after:w-full"
									>
										Support
									</a>
								</li>
							</ul>
						</div>

						<div className="col-span-2 sm:col-span-1">
							<h3 className="mb-8 font-bold font-sans text-[10px] text-rose-600 uppercase tracking-[0.3em]">
								Legal
							</h3>
							<ul className="space-y-6">
								<li>
									<Link
										to="/disclosure/$slug"
										params={{ slug: "privacy-policy" }}
										className="relative font-serif text-base text-slate-600 italic transition-colors after:absolute after:-bottom-1 after:left-0 after:h-[1px] after:w-0 after:bg-rose-600 after:transition-all hover:text-rose-600 hover:after:w-full"
									>
										Privacy Policy
									</Link>
								</li>
								<li>
									<Link
										to="/disclosure/$slug"
										params={{ slug: "terms-of-service" }}
										className="relative font-serif text-base text-slate-600 italic transition-colors after:absolute after:-bottom-1 after:left-0 after:h-[1px] after:w-0 after:bg-rose-600 after:transition-all hover:text-rose-600 hover:after:w-full"
									>
										Terms of Service
									</Link>
								</li>
							</ul>
						</div>
					</div>
				</div>

				<div className="mt-16 flex justify-center pb-8 sm:mt-24 sm:justify-end sm:pb-10">
					<p className="font-bold font-sans text-[10px] text-slate-400 uppercase italic tracking-widest">
						Designed for Excellence
					</p>
				</div>
			</div>

			{/* Bottom Bar */}
			<div className="border-slate-900 border-t pt-8 sm:pt-10">
				<div className="mx-auto max-w-7xl px-6 lg:px-8">
					<div className="flex flex-col items-center justify-between gap-8 pb-8 sm:flex-row sm:pb-10">
						<p className="text-balance text-center font-bold font-sans text-[10px] text-slate-400 uppercase tracking-[0.3em] sm:text-left">
							© {new Date().getFullYear()} Dinerzflow by Jesselton Pixel Sdn
							Bhd. All rights reserved.
						</p>
						<div className="flex gap-10">{/* Social Icons placeholder */}</div>
					</div>
				</div>
			</div>
		</footer>
	);
}
