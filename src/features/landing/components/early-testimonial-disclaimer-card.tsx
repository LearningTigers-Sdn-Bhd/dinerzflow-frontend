import { ShieldAlert } from "lucide-react";

interface EarlyTestimonialDisclaimerCardProps {
	title: string;
	highlight: string;
	description: string;
	bullets: string[];
	className?: string;
}

export function EarlyTestimonialDisclaimerCard({
	title,
	highlight,
	description,
	bullets,
	className = "",
}: EarlyTestimonialDisclaimerCardProps) {
	return (
		<div
			className={`divide-y divide-dashed divide-neutral-700 rounded-md bg-neutral-900 shadow-xs md:grid md:grid-cols-2 md:divide-x md:divide-y-0 ${className}`}
		>
			<div className="flex flex-col items-center gap-5 p-6 text-center md:flex-row md:items-start md:justify-between md:gap-6 md:p-8 md:text-left">
				<ShieldAlert className="h-16 w-16 flex-shrink-0 text-green-500 md:h-20 md:w-20" />
				<div className="max-w-xl">
					<h3 className="font-black text-2xl text-white uppercase tracking-tight sm:text-3xl">
						{title} <span className="text-green-500">{highlight}</span>
					</h3>
					<p className="mt-4 font-medium text-base text-neutral-50 leading-7 sm:text-lg">
						{description}
					</p>
				</div>
			</div>

			<div className="p-6 md:p-8">
				<ul className="space-y-4 font-medium text-neutral-100 text-sm leading-7 sm:text-base">
					{bullets.map((bullet) => (
						<li key={bullet} className="flex items-start gap-3 text-justify">
							<span className="mt-2 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-green-500" />
							<span>{bullet}</span>
						</li>
					))}
				</ul>
			</div>
		</div>
	);
}
