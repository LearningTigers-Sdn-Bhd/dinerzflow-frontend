import type { KonvaEventObject } from "konva/lib/Node";
import { useCallback } from "react";
import { Circle, Group, Rect, Text } from "react-konva";
import { useTheme } from "@/components/provider/theme-provider";
import type { Table } from "@/server/api/table-planning/schema";
import { useCanvasControlStore } from "../control-store";
import { useTablePlanningStore } from "../store";

interface TableNodeProps {
	table: Table;
	isEditMode: boolean;
	sectionWidth: number;
	sectionHeight: number;
}

export function TableNode({
	table,
	isEditMode,
	sectionWidth,
	sectionHeight,
}: TableNodeProps) {
	const { resolvedTheme } = useTheme();
	const isDark = resolvedTheme === "dark";

	const isSelected = useTablePlanningStore(
		(s) => s.selectedTableId === table.id,
	);
	const pendingPos = useTablePlanningStore((s) => s.pendingChanges[table.id]);

	// Do NOT subscribe to offsetX/offsetY/scale reactively here.
	// dragBoundFunc fires during Konva drag frames — reading via getState()
	// avoids recreating the function on every pan/zoom re-render and prevents
	// Konva from replacing the bound function mid-drag.

	// Use pending position if available (during drag session before save)
	const pos = pendingPos ?? {
		pos_x: table.pos_x,
		pos_y: table.pos_y,
	};

	const tableSize =
		table.shape === "long"
			? { w: 120, h: 60 }
			: table.shape === "circle"
				? { w: 80, h: 80 }
				: { w: 80, h: 80 };
	const isCircular = table.shape === "circle";

	// Calculate the radius/half-size for bounds checking
	const halfWidth = isCircular ? 40 : tableSize.w / 2;
	const halfHeight = isCircular ? 40 : tableSize.h / 2;

	// Stable drag bound function — reads store via getState() so it is never
	// recreated on pan/zoom frames. sectionWidth/Height are the only deps that
	// genuinely change the clamping bounds.
	const dragBoundFunc = useCallback(
		(absPos: { x: number; y: number }) => {
			const { offsetX, offsetY, scale } = useCanvasControlStore.getState();
			const localX = (absPos.x - offsetX) / scale;
			const localY = (absPos.y - offsetY) / scale;

			const clampedX = Math.max(
				halfWidth,
				Math.min(localX, sectionWidth - halfWidth),
			);
			const clampedY = Math.max(
				halfHeight,
				Math.min(localY, sectionHeight - halfHeight),
			);

			return {
				x: clampedX * scale + offsetX,
				y: clampedY * scale + offsetY,
			};
		},
		[halfWidth, halfHeight, sectionWidth, sectionHeight],
	);

	const handleDragStart = (e: KonvaEventObject<DragEvent>) => {
		// Only the selected table may be dragged. If somehow a non-selected table
		// starts dragging (e.g. rapid click-drag), cancel it immediately.
		const { selectedTableId } = useTablePlanningStore.getState();
		if (selectedTableId !== table.id) {
			e.target.stopDrag();
		}
	};

	const handleDragEnd = (e: KonvaEventObject<DragEvent>) => {
		useTablePlanningStore
			.getState()
			.updateTablePosition(table.id, e.target.x(), e.target.y());
	};

	const handleClick = (e: KonvaEventObject<MouseEvent | TouchEvent>) => {
		const stage = e.target.getStage();
		if (!stage) return;

		const pointerPos = stage.getPointerPosition();
		const stageRect = stage.container().getBoundingClientRect();

		// Calculate absolute position on screen for the popover
		const coords = pointerPos
			? {
					x: stageRect.left + pointerPos.x,
					y: stageRect.top + pointerPos.y,
				}
			: null;

		useTablePlanningStore.getState().selectTable(table.id, coords);
		e.cancelBubble = true;
	};

	// Colors — Konva renders to <canvas> so Tailwind dark: classes don't apply.
	// We derive colors from resolvedTheme instead.
	const borderColor = table.maintenance_status
		? "#94a3b8"
		: isSelected
			? "#f59e0b"
			: "#2563eb";
	const bgColor = isDark ? "#18181b" : "#ffffff"; // zinc-900 / white
	const textColor = isDark ? "#f8fafc" : "#0f172a"; // slate-50 / slate-950

	return (
		<Group
			x={pos.pos_x}
			y={pos.pos_y}
			draggable={isEditMode && isSelected}
			dragBoundFunc={dragBoundFunc}
			onDragStart={handleDragStart}
			onDragEnd={handleDragEnd}
			onClick={handleClick}
			onTap={handleClick}
			onMouseEnter={(e) => {
				const stage = e.target.getStage();
				if (stage)
					stage.container().style.cursor = isEditMode ? "move" : "pointer";
			}}
			onMouseLeave={(e) => {
				const stage = e.target.getStage();
				if (stage) stage.container().style.cursor = "default";
			}}
		>
			{isCircular ? (
				<Circle
					radius={40}
					fill={bgColor}
					stroke={borderColor}
					strokeWidth={isSelected ? 4 : 2}
					shadowColor="black"
					shadowBlur={isSelected ? 10 : 2}
					shadowOpacity={0.2}
				/>
			) : (
				<Rect
					width={tableSize.w}
					height={tableSize.h}
					cornerRadius={8}
					fill={bgColor}
					stroke={borderColor}
					strokeWidth={isSelected ? 4 : 2}
					offsetX={tableSize.w / 2}
					offsetY={tableSize.h / 2}
					shadowColor="black"
					shadowBlur={isSelected ? 10 : 2}
					shadowOpacity={0.2}
				/>
			)}

			<Text
				text={table.table_number}
				fontSize={16}
				fontStyle="bold"
				fill={textColor}
				align="center"
				verticalAlign="middle"
				width={tableSize.w}
				height={20}
				offsetX={tableSize.w / 2}
				offsetY={10}
			/>

			<Text
				text={`${table.capacity} seats`}
				fontSize={10}
				fill="#64748b"
				align="center"
				verticalAlign="middle"
				width={tableSize.w}
				height={20}
				offsetX={tableSize.w / 2}
				offsetY={-10}
			/>
		</Group>
	);
}
