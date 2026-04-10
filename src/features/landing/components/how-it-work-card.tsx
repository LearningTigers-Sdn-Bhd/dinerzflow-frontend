import { ArrowRight } from "lucide-react";

interface HowItWorkCardProps {
	title: string;
	description: string;
	className?: string;
	features?: string[];
	summary?: string;
	onActionClick?: () => void;
}

export function HowItWorkCard({
	title,
	description,
	className = "",
	features,
	summary,
	onActionClick,
}: HowItWorkCardProps) {
	const steps = features ?? [];
	const hasFeatures = steps.length > 0;

	return (
		<div
			className={`relative overflow-hidden rounded-md border border-rose-200 bg-rose-50 p-6 text-rose-950 shadow-[0_16px_40px_-24px_rgba(15,23,42,0.35)] sm:p-8 ${className}`}
		>
			<div className="relative z-10 flex h-full flex-col">
				<h3 className="font-black text-2xl text-rose-950 uppercase leading-[1.05] tracking-tighter sm:text-[2rem]">
					{title}
				</h3>
				<p className="mt-4 font-medium text-base text-rose-900 leading-relaxed sm:text-lg">
					{description}
				</p>

				{summary && (
					<div className="mt-6 rounded-none border-rose-600 border-l-2 bg-rose-500/20 px-4 py-3">
						<p className="font-semibold text-rose-950 text-sm italic leading-relaxed sm:text-base">
							"{summary}"
						</p>
					</div>
				)}

				{hasFeatures && (
					<ol className="mt-8 space-y-4" aria-label="How it works steps">
						{steps.map((feature, index) => (
							<li key={feature} className="flex items-start gap-3">
								<span className="mt-0.5 inline-flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-rose-600 font-black text-white text-xs">
									{index + 1}
								</span>
								<span className="font-semibold text-rose-900 text-sm leading-relaxed sm:text-base">
									{feature}
								</span>
							</li>
						))}
					</ol>
				)}

				{onActionClick && (
					<button
						type="button"
						onClick={onActionClick}
						className="mt-7 flex w-full items-center justify-center gap-2 rounded-md bg-rose-600 py-4 font-black text-sm text-white uppercase tracking-[0.14em] shadow-lg shadow-rose-600/25 transition-all duration-300 hover:bg-rose-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-700/60 focus-visible:ring-offset-2 focus-visible:ring-offset-rose-50 active:scale-[0.99] active:bg-rose-800 lg:hidden"
					>
						See In Action
						<ArrowRight className="h-4 w-4" />
					</button>
				)}
			</div>
		</div>
	);
}
