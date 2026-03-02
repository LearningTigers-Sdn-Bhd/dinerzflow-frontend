import { Accordion } from "@base-ui/react/accordion";
import { Plus } from "lucide-react";

interface FaqItemProps {
	question: string;
	answer: string;
	index: number;
}

export function FaqItem({ question, answer, index }: FaqItemProps) {
	return (
		<Accordion.Item
			value={`item-${index}`}
			className="group border-b border-slate-100 last:border-0 transition-all duration-500"
		>
			<Accordion.Header>
				<Accordion.Trigger className="group flex w-full items-center justify-between py-8 text-left focus-visible:outline-none">
					<div className="flex items-start gap-6">
						<span className="font-mono text-sm font-bold text-rose-500/40 group-hover:text-rose-500 transition-colors">
							{String(index + 1).padStart(2, "0")}
						</span>
						<span className="text-xl font-bold tracking-tight text-slate-900 group-hover:text-rose-600 transition-colors">
							{question}
						</span>
					</div>
					<div className="relative flex h-8 w-8 items-center justify-center rounded-full bg-slate-50 transition-all duration-500 group-hover:bg-rose-50 group-data-[panel-open]:rotate-45">
						<Plus className="h-5 w-5 text-slate-400 transition-colors group-hover:text-rose-600 group-data-[panel-open]:text-rose-600" />
					</div>
				</Accordion.Trigger>
			</Accordion.Header>
			<Accordion.Panel className="overflow-hidden text-slate-600 transition-all duration-500 ease-[cubic-bezier(0.25,1,0.5,1)] data-[ending-style]:grid-rows-[0fr] data-[ending-style]:opacity-0 data-[starting-style]:grid-rows-[0fr] data-[starting-style]:opacity-0 grid grid-rows-[1fr] opacity-100">
				<div className="overflow-hidden pb-8 pl-14 pr-12 text-lg leading-relaxed font-medium">
					{answer}
				</div>
			</Accordion.Panel>
		</Accordion.Item>
	);
}
