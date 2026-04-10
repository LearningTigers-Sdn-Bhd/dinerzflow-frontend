import { useSuspenseQuery } from "@tanstack/react-query";
import type { KonvaEventObject } from "konva/lib/Node";
import {
	Suspense,
	useCallback,
	useEffect,
	useMemo,
	useRef,
	useState,
} from "react";
import { Layer, Line, Rect, Stage } from "react-konva";
import { tablesQueryOptions } from "@/server/api/table-planning";
import type { Section } from "@/server/api/table-planning/schema";
import { MAX_SCALE, MIN_SCALE, useCanvasControlStore } from "../control-store";
import { useTablePlanningStore } from "../store";
import { TableNode } from "./table-node";
import { ZoomControls } from "./zoom-controls";

// ── Touch gesture helpers ──────────────────────────────────────────────────────

function getTouchDistance(a: Touch, b: Touch) {
	const dx = a.clientX - b.clientX;
	const dy = a.clientY - b.clientY;
	return Math.sqrt(dx * dx + dy * dy);
}

function getTouchMidpoint(a: Touch, b: Touch) {
	return { x: (a.clientX + b.clientX) / 2, y: (a.clientY + b.clientY) / 2 };
}

interface PlanningCanvasProps {
	publicId: string;
	activeSection?: Section;
}

function computeCenterOffset(
	containerW: number,
	containerH: number,
	secW: number,
	secH: number,
	currentScale: number,
) {
	const scaledW = secW * currentScale;
	const scaledH = secH * currentScale;
	return {
		x: scaledW < containerW ? (containerW - scaledW) / 2 : 0,
		y: scaledH < containerH ? (containerH - scaledH) / 2 : 0,
	};
}

// Pure module-level helper — takes section geometry explicitly so it can be
// used inside useCallback without capturing component state in its closure.
function clampOffset(
	nextOffsetX: number,
	nextOffsetY: number,
	nextScale: number,
	containerW: number,
	containerH: number,
	sectionWidth: number,
	sectionHeight: number,
) {
	const scaledW = sectionWidth * nextScale;
	const scaledH = sectionHeight * nextScale;

	const clampedX =
		scaledW <= containerW
			? (containerW - scaledW) / 2
			: Math.min(0, Math.max(containerW - scaledW, nextOffsetX));

	const clampedY =
		scaledH <= containerH
			? (containerH - scaledH) / 2
			: Math.min(0, Math.max(containerH - scaledH, nextOffsetY));

	return { x: clampedX, y: clampedY };
}

// Maximum grid lines rendered per axis to prevent perf issues on very large sections.
const MAX_GRID_LINES = 200;

export function PlanningCanvas({
	publicId,
	activeSection,
}: PlanningCanvasProps) {
	// Subscribe only to values used in render output — not to action functions.
	const activeSectionId = useTablePlanningStore((s) => s.activeSectionId);
	const isEditMode = useTablePlanningStore((s) => s.isEditMode);

	// Subscribe to control store values that drive Stage props (re-render on change is intentional).
	const { scale, offsetX, offsetY } = useCanvasControlStore();

	const containerRef = useRef<HTMLDivElement>(null);
	const [containerDimensions, setContainerDimensions] = useState({
		width: 0,
		height: 0,
	});

	// Use section dimensions if available, otherwise use container dimensions
	const sectionWidth = activeSection?.width ?? containerDimensions.width;
	const sectionHeight = activeSection?.height ?? containerDimensions.height;

	// Handle container resize
	useEffect(() => {
		const updateDimensions = () => {
			if (containerRef.current) {
				const { clientWidth, clientHeight } = containerRef.current;
				if (clientWidth > 0 && clientHeight > 0) {
					setContainerDimensions({ width: clientWidth, height: clientHeight });
				}
			}
		};

		updateDimensions();
		const observer = new ResizeObserver(updateDimensions);
		if (containerRef.current) observer.observe(containerRef.current);

		return () => observer.disconnect();
	}, []);

	// Center section when container dimensions are first known or section changes
	useEffect(() => {
		if (
			containerDimensions.width === 0 ||
			containerDimensions.height === 0 ||
			sectionWidth === 0 ||
			sectionHeight === 0
		)
			return;

		const { scale: currentScale, setOffset: doSetOffset } =
			useCanvasControlStore.getState();
		const centered = computeCenterOffset(
			containerDimensions.width,
			containerDimensions.height,
			sectionWidth,
			sectionHeight,
			currentScale,
		);
		doSetOffset(centered.x, centered.y);
	}, [
		containerDimensions.width,
		containerDimensions.height,
		sectionWidth,
		sectionHeight,
	]);

	// #6 — Attach a non-passive wheel listener so preventDefault() reliably
	// suppresses browser scroll. Browsers register wheel listeners as passive
	// by default on certain elements; the Konva synthetic handler can't override
	// that. This effect blocks the default at the DOM level; the Konva onWheel
	// handler then runs freely for zoom/pan logic.
	useEffect(() => {
		const el = containerRef.current;
		if (!el) return;
		const prevent = (e: WheelEvent) => e.preventDefault();
		el.addEventListener("wheel", prevent, { passive: false });
		return () => el.removeEventListener("wheel", prevent);
	}, []);

	// Touch pinch-to-zoom + two-finger pan.
	// We track gesture state in a ref so the handlers never need to be
	// recreated and don't close over stale reactive values.
	const touchStateRef = useRef<{
		lastDist: number;
		lastMid: { x: number; y: number };
	} | null>(null);

	useEffect(() => {
		const el = containerRef.current;
		if (!el) return;

		const onTouchStart = (e: TouchEvent) => {
			if (e.touches.length !== 2) {
				touchStateRef.current = null;
				return;
			}
			e.preventDefault();
			const [a, b] = [e.touches[0], e.touches[1]];
			touchStateRef.current = {
				lastDist: getTouchDistance(a, b),
				lastMid: getTouchMidpoint(a, b),
			};
		};

		const onTouchMove = (e: TouchEvent) => {
			if (e.touches.length !== 2 || !touchStateRef.current) return;
			e.preventDefault();

			const [a, b] = [e.touches[0], e.touches[1]];
			const newDist = getTouchDistance(a, b);
			const newMid = getTouchMidpoint(a, b);

			const { lastDist, lastMid } = touchStateRef.current;
			const distRatio = newDist / lastDist;

			const {
				scale: currentScale,
				offsetX: currentOffsetX,
				offsetY: currentOffsetY,
			} = useCanvasControlStore.getState();

			const containerRect = el.getBoundingClientRect();
			// Mid-point relative to the container element
			const midX = newMid.x - containerRect.left;
			const midY = newMid.y - containerRect.top;

			// Apply scale change (zoom toward mid-point)
			const rawScale = Math.min(
				MAX_SCALE,
				Math.max(MIN_SCALE, currentScale * distRatio),
			);
			const scaleDelta = rawScale / currentScale;

			const rawX =
				midX - (midX - currentOffsetX) * scaleDelta + (newMid.x - lastMid.x);
			const rawY =
				midY - (midY - currentOffsetY) * scaleDelta + (newMid.y - lastMid.y);

			const containerW = containerDimensions.width || sectionWidth;
			const containerH = containerDimensions.height || sectionHeight;

			const clamped = clampOffset(
				rawX,
				rawY,
				rawScale,
				containerW,
				containerH,
				sectionWidth,
				sectionHeight,
			);

			useCanvasControlStore.setState({
				scale: rawScale,
				offsetX: clamped.x,
				offsetY: clamped.y,
			});

			touchStateRef.current = { lastDist: newDist, lastMid: newMid };
		};

		const onTouchEnd = () => {
			touchStateRef.current = null;
		};

		el.addEventListener("touchstart", onTouchStart, { passive: false });
		el.addEventListener("touchmove", onTouchMove, { passive: false });
		el.addEventListener("touchend", onTouchEnd);
		el.addEventListener("touchcancel", onTouchEnd);

		return () => {
			el.removeEventListener("touchstart", onTouchStart);
			el.removeEventListener("touchmove", onTouchMove);
			el.removeEventListener("touchend", onTouchEnd);
			el.removeEventListener("touchcancel", onTouchEnd);
		};
	}, [containerDimensions, sectionWidth, sectionHeight]);

	// #5 — Stable handler: no deps, reads store via getState() so it never
	// closes over reactive values and is never recreated.
	const handleStageClick = useCallback(
		(e: KonvaEventObject<MouseEvent | TouchEvent>) => {
			const clickedOnTable =
				e.target.findAncestors("Group[draggable=true]", true).length > 0;
			if (!clickedOnTable) {
				useTablePlanningStore.getState().selectTable(null);
			}
		},
		[],
	);

	// #5 — handleWheel only depends on section geometry (sectionWidth/Height,
	// containerDimensions). All store values (scale, offsetX, offsetY, setOffset)
	// are read via getState() inside the handler, so it doesn't re-create on
	// every pan/zoom frame.
	const handleWheel = useCallback(
		(e: KonvaEventObject<WheelEvent>) => {
			// preventDefault is handled by the non-passive DOM listener above.
			const { deltaY, ctrlKey, metaKey, shiftKey } = e.evt;
			const containerW = containerDimensions.width || sectionWidth;
			const containerH = containerDimensions.height || sectionHeight;

			const {
				scale: currentScale,
				offsetX: currentOffsetX,
				offsetY: currentOffsetY,
				setOffset,
			} = useCanvasControlStore.getState();

			if (ctrlKey || metaKey) {
				// Zoom toward pointer position
				const stage = e.target.getStage();
				if (!stage) return;

				const pointer = stage.getPointerPosition();
				if (!pointer) return;

				const zoomFactor = deltaY > 0 ? 0.9 : 1.1;
				const newScale = Math.min(
					MAX_SCALE,
					Math.max(MIN_SCALE, currentScale * zoomFactor),
				);
				const scaleDelta = newScale / currentScale;

				const rawX = pointer.x - (pointer.x - currentOffsetX) * scaleDelta;
				const rawY = pointer.y - (pointer.y - currentOffsetY) * scaleDelta;

				const clamped = clampOffset(
					rawX,
					rawY,
					newScale,
					containerW,
					containerH,
					sectionWidth,
					sectionHeight,
				);
				useCanvasControlStore.setState({
					scale: newScale,
					offsetX: clamped.x,
					offsetY: clamped.y,
				});
			} else if (shiftKey) {
				// Horizontal pan
				const rawX = currentOffsetX - deltaY;
				const clamped = clampOffset(
					rawX,
					currentOffsetY,
					currentScale,
					containerW,
					containerH,
					sectionWidth,
					sectionHeight,
				);
				setOffset(clamped.x, clamped.y);
			} else {
				// Vertical pan
				const rawY = currentOffsetY - deltaY;
				const clamped = clampOffset(
					currentOffsetX,
					rawY,
					currentScale,
					containerW,
					containerH,
					sectionWidth,
					sectionHeight,
				);
				setOffset(clamped.x, clamped.y);
			}
		},
		[containerDimensions, sectionWidth, sectionHeight],
	);

	// Stage fills the container; section content is positioned via x/y/scale
	const stageWidth = containerDimensions.width || sectionWidth;
	const stageHeight = containerDimensions.height || sectionHeight;

	return (
		<div
			ref={containerRef}
			className="relative h-full min-h-[400px] w-full overflow-hidden bg-white sm:min-h-[600px] dark:bg-zinc-950"
		>
			{!activeSectionId ? (
				<div className="absolute inset-0 flex flex-col items-center justify-center bg-muted/5 text-muted-foreground">
					<p className="font-medium text-lg">Please create a section first</p>
					<p className="text-sm">
						Click "+ Add Section" in the toolbar to begin.
					</p>
				</div>
			) : (
				stageWidth > 0 &&
				stageHeight > 0 && (
					<>
						<ZoomControls
							containerWidth={containerDimensions.width}
							containerHeight={containerDimensions.height}
							sectionWidth={sectionWidth}
							sectionHeight={sectionHeight}
						/>
						<Suspense
							fallback={
								<div className="absolute inset-0 flex items-center justify-center text-muted-foreground text-sm">
									Loading tables…
								</div>
							}
						>
							<Stage
								width={stageWidth}
								height={stageHeight}
								x={offsetX}
								y={offsetY}
								scaleX={scale}
								scaleY={scale}
								onClick={handleStageClick}
								onTap={handleStageClick}
								onWheel={handleWheel}
							>
								<TablesLayer
									publicId={publicId}
									sectionId={activeSectionId}
									isEditMode={isEditMode}
									sectionWidth={sectionWidth}
									sectionHeight={sectionHeight}
								/>
							</Stage>
						</Suspense>
					</>
				)
			)}
		</div>
	);
}

function TablesLayer({
	publicId,
	sectionId,
	isEditMode,
	sectionWidth,
	sectionHeight,
}: {
	publicId: string;
	sectionId: string;
	isEditMode: boolean;
	sectionWidth: number;
	sectionHeight: number;
}) {
	const { data: tablesData } = useSuspenseQuery(
		tablesQueryOptions(publicId, sectionId),
	);

	const tables = tablesData?.data ?? [];

	return (
		<Layer>
			{/* Section boundary rect */}
			<Rect
				x={0}
				y={0}
				width={sectionWidth}
				height={sectionHeight}
				stroke="#64748b"
				strokeWidth={2}
				dash={[5, 5]}
				fill="transparent"
				pointerEvents="none"
			/>

			{isEditMode && <CanvasGrid width={sectionWidth} height={sectionHeight} />}

			{tables.map((table) => (
				<TableNode
					key={table.id}
					table={table}
					isEditMode={isEditMode}
					sectionWidth={sectionWidth}
					sectionHeight={sectionHeight}
				/>
			))}
		</Layer>
	);
}

function CanvasGrid({ width, height }: { width: number; height: number }) {
	const lines = useMemo(() => {
		const result = [];
		const spacing = 50;

		const colCount = Math.min(MAX_GRID_LINES, Math.floor(width / spacing));
		const rowCount = Math.min(MAX_GRID_LINES, Math.floor(height / spacing));

		for (let i = 0; i <= colCount; i++) {
			result.push(
				<Line
					key={`v-${i}`}
					points={[i * spacing, 0, i * spacing, height]}
					stroke="#e2e8f0"
					strokeWidth={0.5}
					dash={[5, 5]}
				/>,
			);
		}

		for (let j = 0; j <= rowCount; j++) {
			result.push(
				<Line
					key={`h-${j}`}
					points={[0, j * spacing, width, j * spacing]}
					stroke="#e2e8f0"
					strokeWidth={0.5}
					dash={[5, 5]}
				/>,
			);
		}

		return result;
	}, [width, height]);

	return <>{lines}</>;
}
