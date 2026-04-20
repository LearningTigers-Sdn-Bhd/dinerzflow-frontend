interface HowItWorkCardProps {
	title: string;
	description: string;
	className?: string;
	features?: string[];
	summary?: string;
}

export function HowItWorkCard({
	title,
	description,
	className = "",
	features,
	summary,
}: HowItWorkCardProps) {
	const steps = features ?? [];

	return (
		<div
			className={`relative border-2 border-slate-900 bg-white p-10 text-slate-900 ${className}`}
		>
			<div className="relative z-10 flex h-full flex-col">
				<h3 className="mb-6 font-medium font-serif text-4xl tracking-tight">
					{title}
				</h3>
				<p className="mb-10 font-sans text-lg text-slate-600 leading-relaxed">
					{description}
				</p>

				{summary && (
					<div className="mb-10 border-rose-600 border-l-2 py-2 pl-6">
						<p className="font-serif text-lg text-slate-900 italic">
							"{summary}"
						</p>
					</div>
				)}

				<ol className="space-y-8" aria-label="How it works steps">
					{steps.map((feature, index) => (
						<li key={feature} className="group flex items-start gap-6">
							<span className="font-serif text-3xl text-slate-200 italic transition-colors group-hover:text-rose-600">
								{String(index + 1).padStart(2, "0")}
							</span>
							<span className="pt-2 font-bold font-sans text-slate-900 text-sm uppercase tracking-wider">
								{feature}
							</span>
						</li>
					))}
				</ol>
			</div>

			{/* Decorative corner */}
			<div className="absolute top-0 right-0 -z-0 h-16 w-16 bg-rose-600/5" />
		</div>
	);
}
