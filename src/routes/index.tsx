import { createFileRoute } from "@tanstack/react-router";
import { FaqsSection } from "@/features/landing/faqs-section";
import { FbIndustriesSection } from "@/features/landing/fb-industries-section";
import { FinalCtaSection } from "@/features/landing/final-cta-section";
import { FooterSection } from "@/features/landing/footer-section";
import { HeroSection } from "@/features/landing/hero-section";
import { NavbarSection } from "@/features/landing/navbar-section";
import { SeeInActionSection } from "@/features/landing/see-in-action-section";
import { TestimonySection } from "@/features/landing/testimony-section";
import { TheProblemSection } from "@/features/landing/the-problem-section";
import { TheSolutionSection } from "@/features/landing/the-solution-section";
import { WhyChooseUsSection } from "@/features/landing/why-choose-us-section";

export const Route = createFileRoute("/")({
	head: () => {
		const title =
			"DinerzFlow - Malaysia-first & Borneo-first Restaurant Management Automation";
		const description =
			"DinerzFlow: The ultimate Malaysia-first & Borneo-first Restaurant Management Automation. WhatsApp based table reservation, restaurant customer loyalty, and voucher automation.";
		const ogImageUrl = `/api/image/og?title=${encodeURIComponent(title)}&description=${encodeURIComponent(description)}`;
		const canonicalUrl = "https://dinerzflow.com";

		return {
			meta: [
				{
					title,
				},
				{
					name: "description",
					content: description,
				},
				{
					property: "og:title",
					content: title,
				},
				{
					property: "og:description",
					content: description,
				},
				{
					property: "og:image",
					content: ogImageUrl,
				},
				{
					property: "og:url",
					content: canonicalUrl,
				},
				{
					name: "twitter:url",
					content: canonicalUrl,
				},
				{
					name: "twitter:title",
					content: title,
				},
				{
					name: "twitter:description",
					content: description,
				},
				{
					name: "twitter:image",
					content: ogImageUrl,
				},
			],
			scripts: [
				{
					type: "application/ld+json",
					children: JSON.stringify({
						"@context": "https://schema.org",
						"@type": "SoftwareApplication",
						name: "DinerzFlow",
						operatingSystem: "Web-based",
						applicationCategory: "BusinessApplication",
						description: description,
						featureList: [
							"Malaysia-first & Borneo-first Restaurant Management Automation",
							"WhatsApp Based Table Reservation",
							"Restaurant Customer Management",
							"Restaurant Voucher Automation",
						],
						aggregateRating: {
							"@type": "AggregateRating",
							"ratingValue": "4.8",
							"ratingCount": "120",
						},
					}),
				},
			],
		};
	},
	component: App,
});

function App() {
	return (
		<div className="relative bg-white text-slate-900">
			{/* Grainy Noise Overlay */}
			<div
				className="fixed inset-0 z-[100] pointer-events-none opacity-[0.05] contrast-150 brightness-100 transition-opacity"
				style={{
					backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
				}}
			/>

			<NavbarSection />
			<main>
				<HeroSection />
				<TheProblemSection />
				<TheSolutionSection />
				<WhyChooseUsSection />
				<FbIndustriesSection />
				<SeeInActionSection />
				<TestimonySection />
				<FaqsSection />
				<FinalCtaSection />
			</main>
			<FooterSection />
		</div>
	);
}
