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
	head: () => ({
		meta: [
			{
				title: "DinerzFlow - Streamline Your Restaurant Operations with Ease",
			},
		],
	}),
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
