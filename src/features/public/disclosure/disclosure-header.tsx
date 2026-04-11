import { CalendarDays } from "lucide-react";

type DisclosureHeaderProps = {
	title: string;
	date: string;
	description?: string;
};

const DISCLOSURE_DATE_FORMATTER = new Intl.DateTimeFormat("en-MY", {
	year: "numeric",
	month: "long",
	day: "numeric",
});

function formatDisclosureDate(value: string) {
	const date = new Date(value);
	if (Number.isNaN(date.getTime())) {
		return value;
	}

	return DISCLOSURE_DATE_FORMATTER.format(date);
}

export function DisclosureHeader({
	title,
	date,
	description,
}: DisclosureHeaderProps) {
	return (
		<header className="mb-12 border-slate-200/80 border-b pb-10 sm:mb-14 sm:pb-12">
			<p className="mb-3 inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 font-medium text-[11px] text-slate-700 uppercase tracking-[0.14em]">
				<CalendarDays className="size-3.5" aria-hidden="true" />
				Legal Disclosure
			</p>
			<h1 className="max-w-3xl text-balance font-semibold text-4xl text-slate-950 leading-[1.08] tracking-tight sm:text-5xl">
				{title}
			</h1>
			<p className="mt-4 font-medium text-[13px] text-slate-500 uppercase tracking-wide">
				Last updated {formatDisclosureDate(date)}
			</p>
			{description ? (
				<p className="mt-5 max-w-3xl text-pretty font-medium text-lg text-slate-700 leading-8">
					{description}
				</p>
			) : null}
		</header>
	);
}
