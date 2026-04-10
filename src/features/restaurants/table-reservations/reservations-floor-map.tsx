import { useEffect, useRef, useState } from "react";
import { useTheme } from "@/components/provider/theme-provider";
import { FloorMapCanvas } from "./components/maps/floor-map-canvas";
import { FloorMapLegend } from "./components/maps/floor-map-legend";
import { TableDetailsSidebar } from "./components/maps/table-details-sidebar";
import { ZoomControls } from "./components/maps/zoom-controls";
import { useReservations } from "./context/reservations-context";
import { useReservationsCanvasStore } from "./reservations-canvas-store";

export function ReservationsFloorMap() {
	const {
		activeSection: section,
		tables,
		openTableId,
		setOpenTableId,
		getTableStatus,
	} = useReservations();

	const { resolvedTheme } = useTheme();
	const isDark = resolvedTheme === "dark";
	const containerRef = useRef<HTMLDivElement>(null);
	const [containerDimensions, setContainerDimensions] = useState({
		width: 0,
		height: 0,
	});

	useEffect(() => {
		const update = () => {
			if (containerRef.current) {
				setContainerDimensions({
					width: containerRef.current.clientWidth,
					height: containerRef.current.clientHeight,
				});
			}
		};
		update();
		const observer = new ResizeObserver(update);
		if (containerRef.current) observer.observe(containerRef.current);
		return () => observer.disconnect();
	}, []);

	// Reset viewport whenever the active section changes
	useEffect(() => {
		if (section?.public_id) {
			useReservationsCanvasStore.getState().resetViewport();
		}
	}, [section?.public_id]);

	const borderColor = isDark ? "#334155" : "#cbd5e1";
	const bgFill = isDark ? "#09090b" : "#f8fafc";

	const canvasReady =
		containerDimensions.width > 0 && containerDimensions.height > 0;

	return (
		<div className="grid h-150 w-full grid-cols-3 overflow-hidden rounded-xl border bg-background shadow-sm">
			{/* Left: Map (Col Span 2) */}
			<div
				ref={containerRef}
				className="relative col-span-2 overflow-hidden bg-muted/5"
			>
				<FloorMapLegend />

				{section ? (
					<ZoomControls
						containerWidth={containerDimensions.width}
						containerHeight={containerDimensions.height}
						sectionWidth={section.width}
						sectionHeight={section.height}
					/>
				) : null}

				{!section ? (
					<div className="absolute inset-0 flex items-center justify-center text-muted-foreground text-sm">
						No section selected
					</div>
				) : canvasReady ? (
					<FloorMapCanvas
						section={section}
						tables={tables}
						openTableId={openTableId}
						setOpenTableId={setOpenTableId}
						containerWidth={containerDimensions.width}
						containerHeight={containerDimensions.height}
						isDark={isDark}
						borderColor={borderColor}
						bgFill={bgFill}
						getTableStatus={getTableStatus}
					/>
				) : null}
			</div>

			{/* Right: Sidebar (Col Span 1) */}
			<div className="col-span-1 h-full overflow-hidden border-l">
				<TableDetailsSidebar />
			</div>
		</div>
	);
}
