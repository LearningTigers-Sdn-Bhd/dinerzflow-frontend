import { Link } from "@tanstack/react-router";
import { ArrowRight, Menu } from "lucide-react";

export function NavbarSection() {
	return (
		<header className="sticky top-0 z-50 w-full border-b border-slate-100 bg-white/70 backdrop-blur-xl">
			<div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-6 lg:px-8">
				<div className="flex items-center gap-12">
					<Link
						to="/"
						className="group flex items-center gap-2 text-2xl font-black tracking-tighter text-slate-900 transition-colors hover:text-rose-600"
					>
						<span className="flex h-8 w-8 items-center justify-center rounded-lg bg-rose-600 text-white transition-transform group-hover:rotate-12">
							D
						</span>
						DinerzFlow
					</Link>

					<nav className="hidden lg:flex items-center gap-8">
						{[
							["Problem", "#problem"],
							["Solution", "#solution"],
							["Industries", "#industries"],
							["Testimonials", "#testimonials"],
							["FAQs", "#faqs"],
						].map(([name, href]) => (
							<a
								key={name}
								href={href}
								className="text-sm font-bold uppercase tracking-widest text-slate-500 hover:text-rose-600 transition-colors"
							>
								{name}
							</a>
						))}
					</nav>
				</div>

				<div className="flex items-center gap-6">
					<Link
						to="/dashboard"
						className="inline-flex items-center gap-2 rounded-full bg-slate-900 px-6 py-3 text-xs font-black uppercase tracking-[0.2em] text-white shadow-lg shadow-slate-900/10 hover:bg-rose-600 transition-all duration-300 group"
					>
						Get Started
						<ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
					</Link>
					<button type="button" className="lg:hidden text-slate-900">
						<Menu className="size-6" />
					</button>
				</div>
			</div>
		</header>
	);
}
