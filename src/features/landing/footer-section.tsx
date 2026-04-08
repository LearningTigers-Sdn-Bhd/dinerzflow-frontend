import { Link } from "@tanstack/react-router";
import { AppIcon } from "@/components/app-icon";
import { FooterMenuItem } from "./components/footers/menu-item";

export function FooterSection() {
	return (
		<footer className="border-t border-rose-500/40 bg-rose-600 text-white">
			<div className="mx-auto w-full max-w-7xl px-6 py-16 lg:px-8">
				<div className="grid grid-cols-1 md:grid-cols-4 gap-12 md:gap-8">
					<div className="md:col-span-2">
						<Link
							to="/"
							className="flex items-center gap-2 transition-colors hover:text-rose-50"
						>
							<div className="rounded-md bg-stone-50">
								<AppIcon forceTheme="light" />
							</div>
						</Link>
						<p className="mt-6 max-w-sm text-base leading-7 text-rose-50 font-medium">
							Built for F&B in Malaysia, DinerzFlow delivers WhatsApp-powered
							automation with a simple setup that requires no technical skills.
						</p>
						<div className="mt-8 flex gap-6">
							{/* Social links could go here */}
						</div>
					</div>

					<div>
						<h3 className="mb-6 text-xs font-black uppercase tracking-[0.2em] text-orange-50">
							Product
						</h3>
						<ul className="space-y-4">
							{[
								["Problem", "#problem"],
								["Solution", "#solution"],
								["Business Impact", "#business-impact"],
								["Testimonials", "#testimonials"],
								["FAQs", "#faqs"],
							].map(([name, href]) => (
								<li key={name}>
									<FooterMenuItem href={href}>{name}</FooterMenuItem>
								</li>
							))}
						</ul>
					</div>

					<div>
						<h3 className="mb-6 text-xs font-black uppercase tracking-[0.2em] text-orange-50">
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

			<div className="w-full border-t border-dashed border-rose-300/40" />

			<div className="mx-auto w-full max-w-7xl px-6 py-8 lg:px-8">
				<div className="flex flex-col justify-between gap-6 text-sm font-bold text-rose-100 uppercase tracking-widest sm:flex-row sm:items-center">
					<p>© {new Date().getFullYear()} DinerzFlow. All rights reserved.</p>
					<div className="flex items-center gap-10">
						<a href="#privacy" className="transition-colors hover:text-white">
							Privacy Policy
						</a>
						<a href="#terms" className="transition-colors hover:text-white">
							Terms of Service
						</a>
					</div>
				</div>
			</div>
		</footer>
	);
}
