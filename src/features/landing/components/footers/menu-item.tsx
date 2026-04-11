import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import type { MouseEvent } from "react";

type FooterMenuItemProps = {
	children: string;
	onClick?: (event: MouseEvent<HTMLAnchorElement>) => void;
} & (
	| {
			href: string;
			to?: never;
			hash?: never;
	  }
	| {
			to: string;
			hash?: string;
			href?: never;
	  }
);

const itemClassName =
	"group inline-flex items-center gap-1 text-sm font-bold text-rose-50";

function ItemContent({ children }: { children: string }) {
	return (
		<>
			<span className="relative">
				{children}
				<span className="absolute -bottom-1 left-0 h-px w-0 bg-rose-50 transition-all duration-300 group-hover:w-full" />
			</span>
			<ArrowUpRight className="h-3.5 w-3.5 -translate-x-1 translate-y-1 opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:translate-y-0 group-hover:opacity-100" />
		</>
	);
}

export function FooterMenuItem({
	children,
	hash,
	href,
	onClick,
	to,
}: FooterMenuItemProps) {
	if (to) {
		return (
			<Link
				to={to}
				hash={hash}
				resetScroll={hash ? false : undefined}
				hashScrollIntoView={hash ? false : undefined}
				onClick={onClick}
				className={itemClassName}
			>
				<ItemContent>{children}</ItemContent>
			</Link>
		);
	}

	return (
		<a href={href} onClick={onClick} className={itemClassName}>
			<ItemContent>{children}</ItemContent>
		</a>
	);
}
