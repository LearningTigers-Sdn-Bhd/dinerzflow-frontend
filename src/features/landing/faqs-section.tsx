import { Accordion } from "@base-ui/react/accordion";
import { FadeIn } from "@/components/motion";
import { FaqItem } from "./components/faq-item";

const faqs = [
	{
		question: "How does the WhatsApp integration work for guests?",
		answer:
			"It's completely seamless. Guests can book tables, view your today's menu catalog, and receive digital vouchers directly within WhatsApp. There are no apps to download—it's a well-structured experience within the chat platform they already use every day.",
	},
	{
		question: "How do you handle vouchers and prevent fraud?",
		answer:
			"DinerzFlow uses a centralized, logic-driven voucher engine. Every digital ticket is unique and tracked in real-time, preventing double-use and fraud while ensuring your rewards reach the right customers.",
	},
	{
		question: "Can the system handle complex table assignments?",
		answer:
			"Yes. Our intelligent seating engine uses a best-fit algorithm to maximize your floor's capacity. It even uses spatial logic to suggest combining adjacent tables for larger groups, all while keeping your floor map perfectly synced.",
	},
	{
		question: "How do I build a guest list with DinerzFlow?",
		answer:
			"Guest data is captured through a simple, one-time interaction during their first WhatsApp booking or QR scan. This builds a dedicated guest profile you can use to send personalized rewards for birthdays or festive days without any manual data entry.",
	},
	{
		question: "Is there a long-term contract?",
		answer:
			"No. All of our plans are month-to-month. We want to earn your business every 30 days. You can cancel anytime without penalty.",
	},
	{
		question: "Can I manage multiple locations?",
		answer:
			"Absolutely. DinerzFlow supports multi-site management with centralized control, unified guest profiles, and aggregated reporting across all your venues from a single dashboard.",
	},
];

export function FaqsSection() {
	return (
		<section
			id="faqs"
			className="relative min-h-screen overflow-hidden bg-white py-24 pt-20 sm:py-32"
		>
			{/* Background Decorative Blur */}
			<div className="absolute right-0 bottom-0 h-[600px] w-[600px] translate-x-1/2 -translate-y-1/2 rounded-full bg-rose-200/20 blur-[100px]" />

			<div className="relative z-10 mx-auto max-w-7xl px-6 lg:px-8">
				<div className="grid grid-cols-1 gap-16 lg:grid-cols-12 lg:gap-24">
					{/* Left Column: Header */}
					<FadeIn direction="up" viewportOnce={false} className="lg:col-span-5">
						<div className="sticky top-32">
							<h2 className="font-semibold text-base text-rose-600 uppercase leading-7 tracking-widest">
								Support
							</h2>
							<p className="mt-2 font-black text-4xl text-slate-900 uppercase leading-tight tracking-tighter sm:text-5xl">
								Frequently Asked <br />
								<span className="text-rose-600">Questions.</span>
							</p>
							<p className="mt-6 max-w-md font-medium text-lg text-slate-600 leading-8">
								Everything you need to know about DinerzFlow. Can't find the
								answer you're looking for? Reach out to our 24/7 support team.
							</p>

							<div className="mt-10 flex items-center gap-4">
								<div className="flex -space-x-2">
									{[1, 2, 3].map((i) => (
										<img
											key={i}
											className="h-10 w-10 rounded-full border-2 border-white"
											src={`https://i.pravatar.cc/100?img=${i + 10}`}
											alt="Support Agent"
										/>
									))}
								</div>
								<div className="text-sm">
									<p className="font-bold text-slate-900">
										Still have questions?
									</p>
									<a
										href="#contact"
										className="font-semibold text-rose-600 transition-colors hover:text-rose-700"
									>
										Chat with our team &rarr;
									</a>
								</div>
							</div>
						</div>
					</FadeIn>

					{/* Right Column: FAQ List */}
					<FadeIn
						direction="up"
						delay={0.1}
						viewportOnce={false}
						className="lg:col-span-7"
					>
						<Accordion.Root className="flex w-full flex-col divide-y divide-slate-100 rounded-3xl border border-slate-100 bg-white px-8 shadow-sm">
							{faqs.map((faq, idx) => (
								<FaqItem
									key={faq.question}
									index={idx}
									question={faq.question}
									answer={faq.answer}
								/>
							))}
						</Accordion.Root>
					</FadeIn>
				</div>
			</div>
		</section>
	);
}
