import { Link } from "@tanstack/react-router";
import { ArrowRight, Menu, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { AppIcon } from "@/components/app-icon";
import { cn } from "@/lib/utils";

const LANDING_SECTIONS = [
	["Problem", "problem"],
	["Solution", "solution"],
	["Impact", "business-impact"],
	["Testimonials", "testimonials"],
	["Pricing", "pricing"],
] as const;

export function NavbarSection() {
	const [isOpen, setIsOpen] = useState(false);

	// Disable body scroll when mobile menu is open
	useEffect(() => {
		if (isOpen) {
			document.body.style.overflow = "hidden";
		} else {
			document.body.style.overflow = "unset";
		}
		return () => {
			document.body.style.overflow = "unset";
		};
	}, [isOpen]);

	return (
		<>
			<header
				className={cn(
					"sticky top-0 z-[110] w-full border-b transition-colors duration-300",
					isOpen
						? "border-transparent bg-transparent backdrop-blur-none"
						: "border-slate-200 bg-[#faf9f8]/90 backdrop-blur-md",
				)}
			>
				<div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-6 lg:h-24 lg:px-8">
					<div className="flex items-center gap-4 lg:gap-16">
						<Link
							to="/"
							className="group flex items-center gap-3 transition-opacity hover:opacity-80"
							onClick={() => setIsOpen(false)}
						>
							<AppIcon forceTheme="light" />
						</Link>

						<nav className="hidden items-center gap-10 lg:flex">
							{LANDING_SECTIONS.map(([name, hash]) => (
								<Link
									key={name}
									to="/"
									hash={hash}
									resetScroll={false}
									hashScrollIntoView={false}
									className="relative font-serif text-base text-slate-600 italic transition-colors after:absolute after:-bottom-1 after:left-0 after:h-[1px] after:w-0 after:bg-rose-600 after:transition-all hover:text-rose-600 hover:after:w-full"
								>
									{name}
								</Link>
							))}
						</nav>
					</div>

					<div className="flex items-center gap-6">
						<Link
							to="/dashboard"
							className="group relative hidden items-center gap-3 overflow-hidden border border-slate-900 bg-white px-8 py-3 font-bold font-sans text-slate-900 text-xs uppercase tracking-[0.2em] transition-all hover:bg-slate-900 hover:text-white lg:inline-flex"
						>
							<span className="relative z-10">Get Started</span>
							<ArrowRight className="relative z-10 h-4 w-4 transition-transform group-hover:translate-x-1" />
						</Link>
						<button
							type="button"
							className="relative p-2 text-slate-900 lg:hidden"
							onClick={() => setIsOpen(!isOpen)}
							aria-label="Toggle menu"
						>
							{isOpen ? <X className="size-6" /> : <Menu className="size-6" />}
						</button>
					</div>
				</div>
			</header>

			{/* Mobile Editorial Dropdown */}
			<AnimatePresence>
				{isOpen && (
					<motion.div
						initial={{ opacity: 0 }}
						animate={{ opacity: 1 }}
						exit={{ opacity: 0 }}
						transition={{ duration: 0.2 }}
						className="fixed inset-0 z-[100] flex flex-col bg-[#faf9f8] lg:hidden"
					>
						<motion.div
							initial={{ y: -20 }}
							animate={{ y: 0 }}
							exit={{ y: -20 }}
							transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
							className="flex h-full flex-col px-6 pt-28 pb-12"
						>
							{/* Background Detail - Editorial Lines */}
							<div className="pointer-events-none absolute inset-0 z-0 overflow-hidden opacity-[0.03]">
								<div className="grid h-full w-full grid-cols-4 border-slate-900 border-x">
									{["ml1", "ml2", "ml3"].map((id) => (
										<div
											key={id}
											className="h-full border-slate-900 border-r"
										/>
									))}
								</div>
							</div>

							<nav className="relative z-10 flex flex-1 flex-col justify-center gap-8">
								<p className="font-bold font-sans text-[10px] text-rose-600 uppercase tracking-[0.3em]">
									Menu
								</p>
								<div className="flex flex-col gap-6">
									{LANDING_SECTIONS.map(([name, hash], i) => (
										<motion.div
											key={name}
											initial={{ opacity: 0, x: -10 }}
											animate={{ opacity: 1, x: 0 }}
											transition={{ delay: 0.1 + i * 0.05 }}
										>
											<Link
												to="/"
												hash={hash}
												resetScroll={false}
												hashScrollIntoView={false}
												onClick={() => setIsOpen(false)}
												className="font-serif text-4xl text-slate-900 transition-colors hover:text-rose-600 hover:italic"
											>
												{name}
											</Link>
										</motion.div>
									))}
								</div>
							</nav>

							<motion.div
								initial={{ opacity: 0 }}
								animate={{ opacity: 1 }}
								transition={{ delay: 0.4 }}
								className="relative z-10 mt-auto border-slate-200 border-t pt-10"
							>
								<Link
									to="/dashboard"
									onClick={() => setIsOpen(false)}
									className="group flex w-full items-center justify-between bg-slate-900 px-8 py-6 font-bold font-sans text-sm text-white uppercase tracking-[0.2em] transition-all active:scale-[0.98]"
								>
									<span>Get Started Now</span>
									<ArrowRight className="h-6 w-6 transition-transform group-hover:translate-x-2" />
								</Link>
								<p className="mt-6 text-center font-serif text-slate-400 text-sm italic">
									Ready to grow your restaurant?
								</p>
							</motion.div>
						</motion.div>
					</motion.div>
				)}
			</AnimatePresence>
		</>
	);
}
