import { Link } from "@tanstack/react-router";
import parse, {
	type DOMNode,
	domToReact,
	type Element,
	type HTMLReactParserOptions,
} from "html-react-parser";
import { cn } from "@/lib/utils";

const APP_ORIGIN = "https://dinerzflow.com";
const SAFE_PROTOCOLS = new Set(["http:", "https:", "mailto:", "tel:"]);

function isSafeHref(href: string) {
	if (href.startsWith("/") || href.startsWith("#") || href.startsWith("?")) {
		return true;
	}

	try {
		const url = new URL(href, APP_ORIGIN);
		return SAFE_PROTOCOLS.has(url.protocol);
	} catch {
		return false;
	}
}

function getInternalTo(href: string) {
	if (href.startsWith("/")) {
		return href;
	}

	try {
		const url = new URL(href, APP_ORIGIN);
		if (url.origin !== APP_ORIGIN) {
			return null;
		}

		return `${url.pathname}${url.search}${url.hash}`;
	} catch {
		return null;
	}
}

function isSameTabAnchorLink(href: string) {
	return href.startsWith("#") || href.startsWith("?");
}

type MarkdownProps = {
	html: string;
	className?: string;
	variant?: "default" | "landing";
};

const HEADING_STYLES: Record<"default" | "landing", Record<string, string>> = {
	default: {
		h1: "mt-2 mb-6 scroll-mt-28 text-balance font-semibold text-[2rem] text-slate-900 leading-tight tracking-tight",
		h2: "mt-14 mb-5 scroll-mt-28 border-slate-200 border-t pt-7 text-balance font-semibold text-[1.75rem] text-slate-900 leading-tight tracking-tight",
		h3: "mt-10 mb-4 scroll-mt-28 text-balance font-semibold text-[1.3rem] text-slate-900 leading-tight",
	},
	landing: {
		h1: "mt-2 mb-10 scroll-mt-28 text-balance font-medium font-serif text-[2.5rem] text-slate-900 leading-tight tracking-tight",
		h2: "mt-16 mb-8 scroll-mt-28 border-slate-900 border-t pt-10 text-balance font-medium font-serif text-[2rem] text-slate-900 leading-tight tracking-tight italic",
		h3: "mt-12 mb-6 scroll-mt-28 text-balance font-bold font-sans text-[10px] text-rose-600 uppercase tracking-[0.3em]",
	},
};

const LINK_STYLES: Record<"default" | "landing", string> = {
	default:
		"font-medium text-sky-700 underline decoration-sky-300/70 decoration-1 underline-offset-4 transition-colors hover:text-sky-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2",
	landing:
		"font-serif italic text-slate-900 underline decoration-slate-300 decoration-1 underline-offset-4 transition-colors hover:text-rose-600 hover:decoration-rose-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:ring-offset-2",
};

const HEADING_LINK_STYLES: Record<"default" | "landing", string> = {
	default:
		"font-inherit text-inherit underline decoration-current/30 decoration-1 underline-offset-4 transition-colors hover:text-slate-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:ring-offset-2",
	landing:
		"font-inherit text-inherit underline decoration-current/30 decoration-1 underline-offset-4 transition-colors hover:text-rose-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400 focus-visible:ring-offset-2",
};

const INLINE_CODE_STYLES =
	"rounded bg-slate-100 px-1.5 py-0.5 font-medium font-mono text-[0.9em] text-slate-800";

function isElementNode(node: DOMNode): node is Element {
	return (node as { type?: string }).type === "tag";
}

export function Markdown({
	html,
	className,
	variant = "default",
}: MarkdownProps) {
	const options: HTMLReactParserOptions = {
		replace: (domNode) => {
			if (isElementNode(domNode)) {
				if (domNode.name === "a") {
					const href = domNode.attribs.href?.trim() ?? "";
					const parentName = (domNode.parent as { name?: string } | undefined)
						?.name;
					const isHeadingLink =
						parentName === "h1" || parentName === "h2" || parentName === "h3";
					const linkStyles = isHeadingLink
						? HEADING_LINK_STYLES[variant]
						: LINK_STYLES[variant];
					if (!href || !isSafeHref(href)) {
						return <>{domToReact(domNode.children as DOMNode[], options)}</>;
					}

					if (isSameTabAnchorLink(href)) {
						return (
							<a href={href} className={linkStyles}>
								{domToReact(domNode.children as DOMNode[], options)}
							</a>
						);
					}

					const to = getInternalTo(href);
					if (to) {
						return (
							<Link to={to} className={linkStyles}>
								{domToReact(domNode.children as DOMNode[], options)}
							</Link>
						);
					}

					return (
						<a
							href={href}
							target="_blank"
							rel="noopener noreferrer"
							className={linkStyles}
						>
							{domToReact(domNode.children as DOMNode[], options)}
						</a>
					);
				}

				if (domNode.name in HEADING_STYLES[variant]) {
					const id = domNode.attribs.id;
					const headingClassName = HEADING_STYLES[variant][domNode.name] ?? "";

					if (domNode.name === "h1") {
						return (
							<h1 id={id} className={headingClassName}>
								{domToReact(domNode.children as DOMNode[], options)}
							</h1>
						);
					}

					if (domNode.name === "h2") {
						return (
							<h2 id={id} className={headingClassName}>
								{domToReact(domNode.children as DOMNode[], options)}
							</h2>
						);
					}

					return (
						<h3 id={id} className={headingClassName}>
							{domToReact(domNode.children as DOMNode[], options)}
						</h3>
					);
				}
				if (domNode.name === "p") {
					return (
						<p
							className={cn(
								"my-5 text-[1.06rem] leading-8",
								variant === "landing"
									? "text-justify font-sans text-slate-500"
									: "text-slate-700",
							)}
						>
							{domToReact(domNode.children as DOMNode[], options)}
						</p>
					);
				}
				if (domNode.name === "ul") {
					return (
						<ul className="my-5 list-disc space-y-4 pl-7 marker:text-rose-400">
							{domToReact(domNode.children as DOMNode[], options)}
						</ul>
					);
				}
				if (domNode.name === "ol") {
					return (
						<ol className="my-5 list-decimal space-y-4 pl-7 marker:font-bold marker:font-sans marker:text-[10px] marker:text-rose-600 marker:uppercase">
							{domToReact(domNode.children as DOMNode[], options)}
						</ol>
					);
				}
				if (domNode.name === "li") {
					return (
						<li
							className={cn(
								"pl-1 text-[1.04rem] leading-8",
								variant === "landing"
									? "text-justify font-sans text-slate-500"
									: "text-slate-700",
							)}
						>
							{domToReact(domNode.children as DOMNode[], options)}
						</li>
					);
				}
				if (domNode.name === "blockquote") {
					return (
						<blockquote className="my-8 border-slate-300 border-l-2 pl-4 text-[1.05rem] text-slate-600 italic leading-8">
							{domToReact(domNode.children as DOMNode[], options)}
						</blockquote>
					);
				}
				if (domNode.name === "hr") {
					return <hr className="my-10 border-slate-200" />;
				}
				if (domNode.name === "pre") {
					return (
						<pre className="my-6 overflow-x-auto rounded-xl border border-slate-200 bg-slate-950 p-4 text-slate-100 text-sm leading-6">
							{domToReact(domNode.children as DOMNode[], options)}
						</pre>
					);
				}
				if (domNode.name === "code") {
					const parentNode = domNode.parent;
					const isInline =
						!parentNode || (parentNode as { name?: string }).name !== "pre";

					if (isInline) {
						return (
							<code className={INLINE_CODE_STYLES}>
								{domToReact(domNode.children as DOMNode[], options)}
							</code>
						);
					}

					return (
						<code>{domToReact(domNode.children as DOMNode[], options)}</code>
					);
				}
				if (domNode.name === "em") {
					return (
						<em className="text-slate-700 italic">
							{domToReact(domNode.children as DOMNode[], options)}
						</em>
					);
				}
				if (domNode.name === "strong") {
					return (
						<strong className="font-semibold text-slate-900">
							{domToReact(domNode.children as DOMNode[], options)}
						</strong>
					);
				}
			}
		},
	};

	return <div className={className}>{parse(html, options)}</div>;
}
