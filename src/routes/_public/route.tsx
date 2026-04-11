import { createFileRoute, Outlet } from "@tanstack/react-router";
import { FooterSection } from "@/features/landing/footer-section";
import { NavbarSection } from "@/features/landing/navbar-section";

export const Route = createFileRoute("/_public")({
	component: RouteComponent,
});

function RouteComponent() {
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
			<div className="min-h-screen pb-4 md:pb-16">
				<Outlet />
			</div>
			<FooterSection />
		</div>
	);
}
