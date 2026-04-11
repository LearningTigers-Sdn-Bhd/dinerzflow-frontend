import { Link } from "@tanstack/react-router";
import { AppIcon } from "@/components/app-icon";
import { FooterMenuItem } from "./components/footers/menu-item";

const LANDING_SECTION_LINKS = [
	["Problem", "problem"],
	["Solution", "solution"],
	["Business Impact", "business-impact"],
	["Testimonials", "testimonials"],
	["Pricing", "pricing"],
] as const;

export function FooterSection() {
	return (
		<footer className="border-rose-500/40 border-t bg-rose-600 text-white">
			<div className="mx-auto w-full max-w-7xl px-6 py-16 lg:px-8">
				<div className="grid grid-cols-1 gap-12 md:grid-cols-4 md:gap-8">
					<div className="md:col-span-2">
						<Link
							to="/"
							className="flex items-center gap-2 transition-colors hover:text-rose-50"
						>
							<div className="rounded-md bg-stone-50">
								<AppIcon forceTheme="light" />
							</div>
						</Link>
						<p className="mt-6 max-w-sm font-medium text-base text-rose-50 leading-7">
							Built for F&B in Malaysia, DinerzFlow delivers WhatsApp-powered
							automation with a simple setup that requires no technical skills.
						</p>
						<div className="mt-8 flex gap-6">
							{/* Social links could go here */}
						</div>
					</div>

					<div>
						<h3 className="mb-6 font-black text-orange-50 text-xs uppercase tracking-[0.2em]">
							Product
						</h3>
						<ul className="space-y-4">
							{LANDING_SECTION_LINKS.map(([name, hash]) => (
								<li key={name}>
									<FooterMenuItem to="/" hash={hash}>
										{name}
									</FooterMenuItem>
								</li>
							))}
						</ul>
					</div>

					<div>
						<h3 className="mb-6 font-black text-orange-50 text-xs uppercase tracking-[0.2em]">
							Company
						</h3>
						<ul className="space-y-4">
							<li>
								<FooterMenuItem to="/dashboard">Dashboard</FooterMenuItem>
							</li>
							<li>
								<FooterMenuItem href="mailto:support@dinerzflow.com">
									Support
								</FooterMenuItem>
							</li>
						</ul>
					</div>
				</div>
			</div>

			<div className="w-full border-rose-300/40 border-t border-dashed" />

			<div className="mx-auto w-full max-w-7xl px-6 py-8 lg:px-8">
				<div className="flex flex-col justify-between gap-6 font-bold text-rose-100 text-sm uppercase tracking-widest sm:flex-row sm:items-center">
					<p>© {new Date().getFullYear()} DinerzFlow. All rights reserved.</p>
					<div className="flex items-center gap-10">
						<Link
							to="/disclosure/$slug"
							params={{ slug: "privacy-policy" }}
							className="transition-colors hover:text-white"
						>
							Privacy Policy
						</Link>
						<Link
							to="/disclosure/$slug"
							params={{ slug: "terms-of-service" }}
							className="transition-colors hover:text-white"
						>
							Terms of Service
						</Link>
					</div>
				</div>
			</div>
		</footer>
	);
}
