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
			<div className="mb-10 inline-flex items-center rounded-none border border-slate-200 px-4 py-1.5">
				<p className="font-serif text-[11px] text-slate-500 uppercase italic tracking-[0.25em]">
					Legal Disclosure
				</p>
			</div>
			<h1 className="max-w-3xl text-balance font-medium font-serif text-4xl text-slate-900 leading-tight tracking-tight sm:text-6xl">
				{title}
			</h1>
			<p className="mt-6 font-bold font-sans text-[10px] text-rose-600 uppercase italic tracking-[0.2em]">
				Last updated {formatDisclosureDate(date)}
			</p>
			{description ? (
				<p className="mt-8 max-w-2xl text-pretty font-sans text-lg text-slate-500 italic leading-relaxed">
					{description}
				</p>
			) : null}
		</header>
	);
}
