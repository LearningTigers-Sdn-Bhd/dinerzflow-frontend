import type { KonvaEventObject } from "konva/lib/Node";
import { useCallback, useEffect, useRef } from "react";
import { Layer, Rect, Stage } from "react-konva";
import type { Section, Table } from "@/server/api/table-planning/schema";
import {
	MAX_SCALE,
	MIN_SCALE,
	useReservationsCanvasStore,
} from "../../reservations-canvas-store";
import { TableNode } from "./table-node";

// ── Touch gesture helpers ──────────────────────────────────────────────────────

function getTouchDistance(a: Touch, b: Touch) {
	const dx = a.clientX - b.clientX;
	const dy = a.clientY - b.clientY;
	return Math.sqrt(dx * dx + dy * dy);
}

function getTouchMidpoint(a: Touch, b: Touch) {
	return { x: (a.clientX + b.clientX) / 2, y: (a.clientY + b.clientY) / 2 };
}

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

interface FloorMapCanvasProps {
	section: Section;
	tables: Table[];
	openTableId: number | null;
	setOpenTableId: (id: number | null) => void;
	containerWidth: number;
	containerHeight: number;
	isDark: boolean;
	borderColor: string;
	bgFill: string;
	getTableStatus: (table: Table) => "active" | "maintenance";
}

export function FloorMapCanvas({
	section,
	tables,
	openTableId,
	setOpenTableId,
	containerWidth,
	containerHeight,
	isDark,
	borderColor,
	bgFill,
	getTableStatus,
}: FloorMapCanvasProps) {
	const { scale, offsetX, offsetY } = useReservationsCanvasStore();

	const containerRef = useRef<HTMLDivElement>(null);
	const touchStateRef = useRef<{
		lastDist: number;
		lastMid: { x: number; y: number };
	} | null>(null);

	// Non-passive wheel listener to prevent browser scroll hijack
	useEffect(() => {
		const el = containerRef.current;
		if (!el) return;
		const prevent = (e: WheelEvent) => e.preventDefault();
		el.addEventListener("wheel", prevent, { passive: false });
		return () => el.removeEventListener("wheel", prevent);
	}, []);

	// Touch pinch-to-zoom + two-finger pan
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
			} = useReservationsCanvasStore.getState();

			const containerRect = el.getBoundingClientRect();
			const midX = newMid.x - containerRect.left;
			const midY = newMid.y - containerRect.top;

			const rawScale = Math.min(
				MAX_SCALE,
				Math.max(MIN_SCALE, currentScale * distRatio),
			);
			const scaleDelta = rawScale / currentScale;

			const rawX =
				midX - (midX - currentOffsetX) * scaleDelta + (newMid.x - lastMid.x);
			const rawY =
				midY - (midY - currentOffsetY) * scaleDelta + (newMid.y - lastMid.y);

			const clamped = clampOffset(
				rawX,
				rawY,
				rawScale,
				containerWidth,
				containerHeight,
				section.width,
				section.height,
			);

			useReservationsCanvasStore.setState({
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
	}, [containerWidth, containerHeight, section.width, section.height]);

	const handleWheel = useCallback(
		(e: KonvaEventObject<WheelEvent>) => {
			const { deltaY, ctrlKey, metaKey, shiftKey } = e.evt;

			const {
				scale: currentScale,
				offsetX: currentOffsetX,
				offsetY: currentOffsetY,
				setOffset,
			} = useReservationsCanvasStore.getState();

			if (ctrlKey || metaKey) {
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
					containerWidth,
					containerHeight,
					section.width,
					section.height,
				);
				useReservationsCanvasStore.setState({
					scale: newScale,
					offsetX: clamped.x,
					offsetY: clamped.y,
				});
			} else if (shiftKey) {
				const rawX = currentOffsetX - deltaY;
				const clamped = clampOffset(
					rawX,
					currentOffsetY,
					currentScale,
					containerWidth,
					containerHeight,
					section.width,
					section.height,
				);
				setOffset(clamped.x, clamped.y);
			} else {
				const rawY = currentOffsetY - deltaY;
				const clamped = clampOffset(
					currentOffsetX,
					rawY,
					currentScale,
					containerWidth,
					containerHeight,
					section.width,
					section.height,
				);
				setOffset(clamped.x, clamped.y);
			}
		},
		[containerWidth, containerHeight, section.width, section.height],
	);

	return (
		<div ref={containerRef} className="w-full h-full overflow-hidden">
			<Stage
				width={containerWidth}
				height={containerHeight}
				x={offsetX}
				y={offsetY}
				scaleX={scale}
				scaleY={scale}
				onClick={() => setOpenTableId(null)}
				onTap={() => setOpenTableId(null)}
				onWheel={handleWheel}
			>
				<Layer>
					<Rect
						x={0}
						y={0}
						width={section.width}
						height={section.height}
						fill={bgFill}
					/>
					<Rect
						x={0}
						y={0}
						width={section.width}
						height={section.height}
						stroke={borderColor}
						strokeWidth={2}
						dash={[6, 4]}
						fill="transparent"
						pointerEvents="none"
					/>
					{tables.map((table) => (
						<TableNode
							key={table.id}
							table={table}
							isDark={isDark}
							isSelected={openTableId === table.id}
							status={getTableStatus(table)}
							onClick={setOpenTableId}
						/>
					))}
				</Layer>
			</Stage>
		</div>
	);
}
