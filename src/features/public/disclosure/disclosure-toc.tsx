import { Link } from "@tanstack/react-router";
import { Link as LinkIcon } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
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

	return (
		<nav aria-label="Table of contents" className="w-full">
			<p className="mb-3 inline-flex items-center gap-2 font-semibold text-slate-900 text-sm">
				<LinkIcon className="size-4 text-slate-500" aria-hidden="true" />
				On This Page
			</p>
			<ul className="border-slate-200 border-l pl-3 text-sm">
				{tocItems.map((heading) => {
					const isActive = activeId === heading.id;

					return (
						<li
							key={`${heading.id}-${heading.level}`}
							className="relative my-1"
						>
							<Link
								to="."
								hash={heading.id}
								resetScroll={false}
								hashScrollIntoView={{ behavior: "smooth", block: "start" }}
								onClick={() => setActiveId(heading.id)}
								aria-current={isActive ? "location" : undefined}
								className={cn(
									"block rounded-r-md px-2 py-1 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:ring-offset-2",
									heading.level === 2 && "font-medium text-slate-700",
									heading.level === 3 && "pl-5 text-slate-500 text-xs",
									isActive &&
										"bg-rose-50 font-semibold text-rose-800 before:absolute before:top-1/2 before:left-[-13px] before:h-5 before:w-[3px] before:-translate-y-1/2 before:rounded-full before:bg-rose-500",
									!isActive && "hover:text-slate-900",
								)}
							>
								{heading.text}
							</Link>
						</li>
					);
				})}
			</ul>
		</nav>
	);
}
