import { TanStackDevtools } from "@tanstack/react-devtools";
import type { QueryClient } from "@tanstack/react-query";
import {
	createRootRouteWithContext,
	HeadContent,
	Outlet,
	Scripts,
} from "@tanstack/react-router";
import { TanStackRouterDevtoolsPanel } from "@tanstack/react-router-devtools";
import { Suspense } from "react";
import { AppToaster } from "@/components/app-toaster";
import { ModalProvider } from "@/components/modal/modal-provider";
import { NavigationProgress } from "@/components/navigation-progress";
import { AuthProvider } from "@/components/provider/auth-provider";
import RootProvider from "@/components/provider/root-provider";
import { ThemeProvider } from "@/components/provider/theme-provider";
import { TooltipProvider } from "@/components/ui/tooltip";
import { sessionQueryOptions } from "@/server/api/auth/query";

import "@/styles.css";

interface MyRouterContext {
	queryClient: QueryClient;
}

export const Route = createRootRouteWithContext<MyRouterContext>()({
	loader: async ({ context, location }) => {
		const initialSession =
			await context.queryClient.ensureQueryData(sessionQueryOptions);
		return {
			initialSession,
			location,
		};
	},
	head: ({ loaderData, matches }) => {
		const title = "DinerzFlow";
		const description =
			"The all-in-one restaurant management operating system.";
		const ogImageUrl = `/api/image/og?title=${encodeURIComponent(title)}&description=${encodeURIComponent(description)}`;
		const location = loaderData?.location;
		const canonicalUrl = `https://dinerzflow.com${location?.href === "/" ? "" : (location?.href ?? "")}`;

		return {
			meta: [
				{
					charSet: "utf-8",
				},
				{
					name: "viewport",
					content: "width=device-width, initial-scale=1",
				},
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
					property: "og:type",
					content: "website",
				},
				{
					name: "twitter:card",
					content: "summary_large_image",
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
			links: [
				{
					rel: "manifest",
					// Installed from the till, the app opens straight into the till, full screen.
					href: matches.some((match) => match.pathname.startsWith("/pos"))
						? "/pos-manifest.json"
						: "/manifest.json",
				},
				{
					rel: "icon",
					href: "/favicon.ico",
				},
				{
					rel: "icon",
					type: "image/svg+xml",
					href: "/assets/white-bg-icon.svg",
				},
				{
					rel: "canonical",
					href: canonicalUrl,
				},
			],
			scripts: [
				{
					type: "application/ld+json",
					children: JSON.stringify({
						"@context": "https://schema.org",
						"@type": "Organization",
						name: "DinerzFlow",
						url: "https://dinerzflow.com",
						logo: "https://dinerzflow.com/assets/white-bg-icon.svg",
						address: {
							"@type": "PostalAddress",
							addressLocality: "Kota Kinabalu",
							addressRegion: "Sabah",
							addressCountry: "MY",
						},
						contactPoint: {
							"@type": "ContactPoint",
							telephone: "+60177268130",
							contactType: "customer service",
							availableLanguage: ["English", "Malay", "Chinese"],
							hoursAvailable: "Mo-Fr 08:00-17:00",
							email: "info@dinerzflow.com",
						},
					}),
				},
				{
					type: "application/ld+json",
					children: JSON.stringify({
						"@context": "https://schema.org",
						"@type": "WebSite",
						name: "DinerzFlow",
						url: "https://dinerzflow.com",
						potentialAction: {
							"@type": "SearchAction",
							target: "https://dinerzflow.com/search?q={search_term_string}",
							"query-input": "required name=search_term_string",
						},
					}),
				},
			],
		};
	},
	component: RootComponent,
	shellComponent: RootDocument,
});

const themeScript = `
(function() {
  try {
    var theme = localStorage.getItem('dinerzflow-theme');
    var resolved = theme === 'dark' || theme === 'light'
      ? theme
      : window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    document.documentElement.classList.add(resolved);
  } catch (e) {}
})();
`;

function RootComponent() {
	return <Outlet />;
}

function RootDocument({ children }: { children: React.ReactNode }) {
	const { queryClient } = Route.useRouteContext();

	return (
		<html lang="en" suppressHydrationWarning>
			<head>
				{/* biome-ignore lint/security/noDangerouslySetInnerHtml: intentional inline script to prevent theme FOUC on SSR */}
				<script dangerouslySetInnerHTML={{ __html: themeScript }} />
				<HeadContent />
			</head>
			<body>
				<RootProvider queryClient={queryClient}>
					<AuthProvider>
						<Suspense>
							<ThemeProvider
								defaultTheme="system"
								storageKey="dinerzflow-theme"
							>
								<ModalProvider>
									<TooltipProvider>
										<AppToaster />
										<NavigationProgress />
										{children}
									</TooltipProvider>
								</ModalProvider>
							</ThemeProvider>
						</Suspense>
					</AuthProvider>
					<TanStackDevtools
						config={{
							position: "bottom-right",
						}}
						plugins={[
							{
								name: "Tanstack Router",
								render: <TanStackRouterDevtoolsPanel />,
							},
						]}
					/>
				</RootProvider>
				<Scripts />
			</body>
		</html>
	);
}
