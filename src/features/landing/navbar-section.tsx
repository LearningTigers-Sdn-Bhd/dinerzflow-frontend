import { Link } from "@tanstack/react-router";
import { ArrowRight, Menu } from "lucide-react";
import { AppIcon } from "@/components/app-icon";

const LANDING_SECTIONS = [
	["Problem", "problem"],
	["Solution", "solution"],
	["Impact", "business-impact"],
	["Testimonials", "testimonials"],
	["Pricing", "pricing"],
] as const;

export function NavbarSection() {
	return (
		<header className="sticky top-0 z-50 w-full border-slate-100 border-b bg-white/70 backdrop-blur-xl">
			<div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-6 lg:px-8">
				<div className="flex items-center gap-12">
					<Link
						to="/"
						className="flex items-center gap-2 transition-colors hover:text-rose-600"
					>
						<AppIcon forceTheme="light" />
					</Link>

					<nav className="hidden items-center gap-8 lg:flex">
						{LANDING_SECTIONS.map(([name, hash]) => (
							<Link
								key={name}
								to="/"
								hash={hash}
								resetScroll={false}
								hashScrollIntoView={false}
								className="font-bold text-slate-500 text-sm uppercase tracking-widest transition-colors hover:text-rose-600"
							>
								{name}
							</Link>
						))}
					</nav>
				</div>

				<div className="flex items-center gap-6">
					<Link
						to="/dashboard"
						className="group inline-flex items-center gap-2 rounded-full bg-slate-900 px-6 py-3 font-black text-white text-xs uppercase tracking-[0.2em] shadow-lg shadow-slate-900/10 transition-all duration-300 hover:bg-rose-600"
					>
						Get Started
						<ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
					</Link>
					<button type="button" className="text-slate-900 lg:hidden">
						<Menu className="size-6" />
					</button>
				</div>
			</div>
		</header>
	);
}
