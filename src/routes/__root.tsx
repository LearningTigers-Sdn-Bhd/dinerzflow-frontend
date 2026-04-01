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
	loader: async ({ context }) => {
		const initialSession =
			await context.queryClient.ensureQueryData(sessionQueryOptions);
		return {
			initialSession,
		};
	},
	head: () => ({
		meta: [
			{
				charSet: "utf-8",
			},
			{
				name: "viewport",
				content: "width=device-width, initial-scale=1",
			},
			{
				title: "DinerzFlow",
			},
		],
		links: [
			{
				rel: "icon",
				href: "/favicon.ico",
			},
		],
	}),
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
	const { queryClient } = Route.useRouteContext();

	return (
		<RootProvider queryClient={queryClient}>
			<AuthProvider>
				<Suspense>
					<ThemeProvider defaultTheme="system" storageKey="dinerzflow-theme">
						<ModalProvider>
							<TooltipProvider>
								<AppToaster />
								<NavigationProgress />
								<Outlet />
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
	);
}

function RootDocument({ children }: { children: React.ReactNode }) {
	return (
		<html lang="en" suppressHydrationWarning>
			<head>
				{/* biome-ignore lint/security/noDangerouslySetInnerHtml: intentional inline script to prevent theme FOUC on SSR */}
				<script dangerouslySetInnerHTML={{ __html: themeScript }} />
				<HeadContent />
			</head>
			<body>
				{children}
				<Scripts />
			</body>
		</html>
	);
}
