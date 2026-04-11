import { createFileRoute, useRouterState } from "@tanstack/react-router";
import { useEffect } from "react";
import { BusinessImpactSection } from "@/features/landing/business-impact-section";
import { GradientPulseBall } from "@/features/landing/components/gradient-pulse-ball";
import { EarlyTestimonySection } from "@/features/landing/early-testimony-section";
import { FinalCtaSection } from "@/features/landing/final-cta-section";
import { FooterSection } from "@/features/landing/footer-section";
import { HeroSection } from "@/features/landing/hero-section";
import { HowItWorksSection } from "@/features/landing/how-it-works-section";
import { NavbarSection } from "@/features/landing/navbar-section";
import { PricingSection } from "@/features/landing/pricing-section";
import { TheProblemSection } from "@/features/landing/the-problem-section";
import { TheSolutionSection } from "@/features/landing/the-solution-section";
import { WhyWhatsappSection } from "@/features/landing/why-whatsapp-section";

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
							ratingValue: "4.8",
							ratingCount: "120",
						},
					}),
				},
			],
		};
	},
	component: App,
});

function App() {
	const hash = useRouterState({ select: (s) => s.location.hash });

	useEffect(() => {
		if (!hash || typeof window === "undefined") {
			return;
		}

		const normalizedHash = hash.startsWith("#") ? hash.slice(1) : hash;
		if (!normalizedHash) {
			return;
		}

		const targetId = decodeURIComponent(normalizedHash);
		if (!targetId) {
			return;
		}

		let frameCount = 0;
		let rafId = 0;
		const maxFrames = 90;
		const navOffset = 96;

		const scrollToHashTarget = () => {
			const target = document.getElementById(targetId);
			if (!target) {
				frameCount += 1;
				if (frameCount <= maxFrames) {
					rafId = window.requestAnimationFrame(scrollToHashTarget);
				}
				return;
			}

			const y = target.getBoundingClientRect().top + window.scrollY - navOffset;
			window.scrollTo({
				top: Math.max(y, 0),
				behavior: "smooth",
			});
		};

		rafId = window.requestAnimationFrame(scrollToHashTarget);

		return () => {
			window.cancelAnimationFrame(rafId);
		};
	}, [hash]);

	return (
		<div className="relative overflow-x-clip bg-white text-slate-900">
			{/* Grainy Noise Overlay */}
			<div
				className="pointer-events-none fixed inset-0 z-[100] opacity-[0.05] brightness-100 contrast-150 transition-opacity"
				style={{
					backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
				}}
			/>

			<NavbarSection />
			<main>
				<div className="relative overflow-x-clip">
					<div className="relative overflow-x-clip">
						<HeroSection />
						<div className="pointer-events-none absolute inset-x-0 bottom-0 z-[1]">
							<GradientPulseBall
								className="right-[-6rem] -bottom-16 h-[22rem] w-[22rem] blur-[140px]"
								colorClassName="bg-rose-300/20"
							/>
						</div>
					</div>

					<div className="relative overflow-x-clip">
						<TheProblemSection />
						<div className="pointer-events-none absolute inset-x-0 top-0 z-[1]">
							<GradientPulseBall
								className="-top-16 right-[-5rem] h-[20rem] w-[20rem] blur-[130px]"
								colorClassName="bg-orange-200/20"
								delayMs={250}
							/>
						</div>
					</div>
				</div>
				<TheSolutionSection />
				<HowItWorksSection />
				<BusinessImpactSection />
				<EarlyTestimonySection />
				<div className="relative isolate overflow-hidden">
					<svg
						viewBox="0 0 1440 390"
						preserveAspectRatio="none"
						aria-hidden="true"
						className="block h-[110px] w-full"
					>
						<path
							d="M 0,400 L 0,150 C 157.7333333333333,164.39999999999998 315.4666666666666,178.79999999999998 467,169 C 618.5333333333334,159.20000000000002 763.8666666666666,125.2 925,118 C 1086.1333333333334,110.8 1263.0666666666666,130.4 1440,150 L 1440,400 L 0,400 Z"
							stroke="none"
							strokeWidth="0"
							fill="#171717"
							fillOpacity="1"
						/>
					</svg>

					<div className="relative -mt-px bg-gradient-to-b from-neutral-900 via-stone-900 to-stone-950">
						<div className="pointer-events-none absolute inset-0 z-0 hidden xl:block">
							<div className="absolute inset-y-0 right-10 left-10">
								<div className="absolute inset-y-0 right-0 border-white/15 border-r-2 border-dashed" />
								<div
									className="absolute inset-y-0 right-0 w-[2px] opacity-80"
									style={{
										background:
											"linear-gradient(to bottom, rgb(110 231 183), rgb(251 113 133), rgb(251 146 60))",
										WebkitMaskImage:
											"repeating-linear-gradient(to bottom, black 0 10px, transparent 10px 18px)",
										maskImage:
											"repeating-linear-gradient(to bottom, black 0 10px, transparent 10px 18px)",
									}}
								/>
							</div>
						</div>

						<div className="pointer-events-none absolute inset-0 z-[1]">
							<GradientPulseBall
								className="top-[8%] -left-20 h-96 w-96 blur-[150px]"
								colorClassName="bg-emerald-500/16"
							/>
							<GradientPulseBall
								className="top-[16%] right-[-5rem] h-[28rem] w-[28rem] blur-[170px]"
								colorClassName="bg-emerald-300/8"
								delayMs={250}
							/>
							<GradientPulseBall
								className="top-[50%] right-[18%] h-[26rem] w-[26rem] blur-[160px]"
								colorClassName="bg-rose-500/9"
								delayMs={650}
							/>
							<GradientPulseBall
								className="bottom-[18%] -left-16 h-[28rem] w-[28rem] blur-[160px]"
								colorClassName="bg-rose-600/12"
								delayMs={400}
							/>
							<GradientPulseBall
								className="right-[-6rem] bottom-[2%] h-[30rem] w-[30rem] blur-[170px]"
								colorClassName="bg-orange-500/14"
								delayMs={1000}
							/>
						</div>

						<div className="relative z-10">
							<WhyWhatsappSection />
							<PricingSection />
							<FinalCtaSection />
						</div>
					</div>
				</div>
			</main>
			<FooterSection />
		</div>
	);
}
