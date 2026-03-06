import { TanStackDevtools } from "@tanstack/react-devtools";
import type { QueryClient } from "@tanstack/react-query";
import {
	createRootRouteWithContext,
	HeadContent,
	Scripts,
} from "@tanstack/react-router";
import { TanStackRouterDevtoolsPanel } from "@tanstack/react-router-devtools";
import { AppToaster } from "@/components/app-toaster";
import { ModalProvider } from "@/components/modal/modal-provider";
import { NavigationProgress } from "@/components/navigation-progress";
import { AuthProvider } from "@/components/provider/auth-provider";
import RootProvider from "@/components/provider/root-provider";
import { ThemeProvider } from "@/components/provider/theme-provider";
import { TooltipProvider } from "@/components/ui/tooltip";
import { sessionQueryOptions } from "@/server/api/auth/query";

import appCss from "@/styles.css?url";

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
				rel: "stylesheet",
				href: appCss,
				blocking: "render",
			},
		],
	}),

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
						<ThemeProvider defaultTheme="system" storageKey="dinerzflow-theme">
							<ModalProvider>
								<TooltipProvider>
									<AppToaster />
									<NavigationProgress />
									{children}
								</TooltipProvider>
							</ModalProvider>
						</ThemeProvider>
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
