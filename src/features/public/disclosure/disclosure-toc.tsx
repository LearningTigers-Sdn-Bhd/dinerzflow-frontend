import { Link } from "@tanstack/react-router";
import { List, X } from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useMemo, useState } from "react";
import {
	Sheet,
	SheetClose,
	SheetContent,
	SheetHeader,
	SheetTitle,
	SheetTrigger,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import type { MarkdownHeading } from "@/utils/markdown";

type DisclosureTocProps = {
	headings: Array<MarkdownHeading>;
};

export function DisclosureToc({ headings }: DisclosureTocProps) {
	const tocItems = useMemo(
		() => headings.filter((heading) => heading.id),
		[headings],
	);
	const [activeId, setActiveId] = useState(tocItems[0]?.id ?? "");
	const [isMobileOpen, setIsMobileOpen] = useState(false);

	const activeHeading = useMemo(
		() => tocItems.find((item) => item.id === activeId) ?? tocItems[0],
		[tocItems, activeId],
	);

	useEffect(() => {
		setActiveId(tocItems[0]?.id ?? "");
	}, [tocItems]);

	useEffect(() => {
		if (typeof window === "undefined") {
			return;
		}

		const syncHash = () => {
			const hashId = decodeURIComponent(window.location.hash.replace("#", ""));
			if (hashId) {
				setActiveId(hashId);
			}
		};

		syncHash();
		window.addEventListener("hashchange", syncHash);

		return () => {
			window.removeEventListener("hashchange", syncHash);
		};
	}, []);

	useEffect(() => {
		if (typeof window === "undefined" || tocItems.length === 0) {
			return;
		}

		const ids = tocItems.map((item) => item.id);
		const visibleHeadings = new Map<string, number>();

		const observer = new IntersectionObserver(
			(entries) => {
				for (const entry of entries) {
					const id = (entry.target as HTMLElement).id;
					if (!id) {
						continue;
					}

					if (entry.isIntersecting) {
						visibleHeadings.set(id, Math.abs(entry.boundingClientRect.top));
					} else {
						visibleHeadings.delete(id);
					}
				}

				if (visibleHeadings.size > 0) {
					const [currentId] = [...visibleHeadings.entries()].sort(
						(a, b) => a[1] - b[1],
					)[0] ?? [ids[0]];

					if (currentId) {
						setActiveId(currentId);
					}
					return;
				}

				const passedHeadings = ids
					.map((id) => {
						const node = document.getElementById(id);
						return {
							id,
							top:
								node?.getBoundingClientRect().top ?? Number.POSITIVE_INFINITY,
						};
					})
					.filter((item) => item.top <= 140);

				if (passedHeadings.length > 0) {
					setActiveId(
						passedHeadings[passedHeadings.length - 1]?.id ?? ids[0] ?? "",
					);
					return;
				}

				setActiveId(ids[0] ?? "");
			},
			{
				root: null,
				rootMargin: "-20% 0px -65% 0px",
				threshold: [0, 0.1, 0.5, 1],
			},
		);

		for (const id of ids) {
			const element = document.getElementById(id);
			if (element) {
				observer.observe(element);
			}
		}

		return () => {
			observer.disconnect();
		};
	}, [tocItems]);

	if (tocItems.length === 0) {
		return null;
	}

	const TocList = ({ mobile = false }: { mobile?: boolean }) => (
		<ul
			className={cn(
				"space-y-4 border-slate-200 border-l pl-4",
				mobile && "border-slate-100",
			)}
		>
			{tocItems.map((heading) => {
				const isActive = activeId === heading.id;

				return (
					<li key={`${heading.id}-${heading.level}`} className="relative">
						{isActive && (
							<motion.div
								layoutId={
									mobile ? "active-indicator-mobile" : "active-indicator"
								}
								className="absolute top-1/2 left-[-17px] h-[1px] w-4 -translate-y-1/2 bg-rose-600"
								transition={{
									type: "spring",
									stiffness: 300,
									damping: 30,
								}}
							/>
						)}
						<Link
							to="."
							hash={heading.id}
							resetScroll={false}
							hashScrollIntoView={{ behavior: "smooth", block: "start" }}
							onClick={() => {
								setActiveId(heading.id);
								if (mobile) {
									setIsMobileOpen(false);
								}
							}}
							aria-current={isActive ? "location" : undefined}
							className={cn(
								"block transition-all focus-visible:outline-none",
								heading.level === 2 &&
									"font-serif text-lg text-slate-600 italic",
								heading.level === 3 &&
									"pl-4 font-sans text-slate-400 text-xs uppercase tracking-widest",
								isActive && "text-slate-900",
								!isActive && "hover:text-slate-900",
							)}
						>
							{heading.text}
						</Link>
					</li>
				);
			})}
		</ul>
	);

	return (
		<>
			{/* Mobile Floating Bottom Pill */}
			<div className="fixed bottom-10 left-1/2 z-[90] -translate-x-1/2 lg:hidden">
				<Sheet open={isMobileOpen} onOpenChange={setIsMobileOpen}>
					<SheetTrigger
						render={
							<button
								type="button"
								className="flex items-center gap-4 rounded-full border border-rose-100 bg-rose-50 px-6 py-3 shadow-2xl transition-all active:scale-95"
							>
								<div className="flex items-center gap-2">
									<List className="size-4 text-rose-600" />
									<span className="font-bold font-sans text-[10px] text-rose-600 uppercase tracking-[0.2em]">
										Contents
									</span>
								</div>
								<div className="h-3 w-[1px] bg-rose-200" />
								<span className="max-w-[120px] truncate font-serif text-rose-900 text-xs italic">
									{activeHeading?.text}
								</span>
							</button>
						}
					/>
					<SheetContent
						side="bottom"
						showCloseButton={false}
						className="!h-[70vh] z-[200] rounded-t-3xl border-slate-200 border-t bg-[#faf9f8] p-0 shadow-2xl"
					>
						<SheetHeader className="relative border-slate-100 border-b p-8">
							<SheetTitle className="font-bold font-sans text-[10px] text-rose-600 uppercase tracking-[0.3em]">
								On This Page
							</SheetTitle>
							<SheetClose
								render={
									<button
										type="button"
										className="absolute top-1/2 right-8 -translate-y-1/2 p-2 text-slate-400 hover:text-slate-900"
									>
										<X className="size-5" />
										<span className="sr-only">Close</span>
									</button>
								}
							/>
						</SheetHeader>
						<div className="flex-1 overflow-y-auto px-8 py-10 pb-20">
							<TocList mobile />
						</div>
					</SheetContent>
				</Sheet>
			</div>

			{/* Desktop Sidebar TOC */}
			<nav aria-label="Table of contents" className="hidden w-full lg:block">
				<h3 className="mb-8 font-bold font-sans text-[10px] text-rose-600 uppercase tracking-[0.3em]">
					On This Page
				</h3>
				<TocList />
			</nav>
		</>
	);
}
