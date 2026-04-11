import { Markdown } from "@/components/Markdown";

type DisclosureBodyProps = {
	html: string;
	variant?: "default" | "landing";
};

export function DisclosureBody({
	html,
	variant = "default",
}: DisclosureBodyProps) {
	return (
		<section
			aria-label="Disclosure content"
			className={`min-w-0 max-w-3xl ${variant === "landing" ? "text-rose-950" : "text-slate-700"}`}
		>
			<Markdown
				html={html}
				variant={variant}
				className={`prose ${variant === "landing" ? "prose-rose" : "prose-slate"} prose-li:my-2 prose-ol:my-5 prose-p:my-5 prose-ul:my-5 max-w-none prose-ol:pl-7 prose-ul:pl-7`}
			/>
		</section>
	);
}
