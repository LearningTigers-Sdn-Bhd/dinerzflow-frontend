import type { KonvaEventObject } from "konva/lib/Node";
import { useEffect, useRef, useState } from "react";
import { Circle, Group, Layer, Rect, Stage, Text } from "react-konva";
import { useTheme } from "@/components/provider/theme-provider";
import { Button } from "@/components/ui/button";
import type { Section, Table } from "@/server/api/table-planning/schema";
import type { Reservation } from "@/server/api/table-reservations/schema";
import { useReservations } from "./context/reservations-context";

// Table node dimensions — must match planning-canvas table-node sizes
const TABLE_SIZES: Record<string, { w: number; h: number }> = {
	small: { w: 80, h: 80 },
	long: { w: 120, h: 60 },
	circle: { w: 80, h: 80 },
};

function statusFillColor(status?: string, maintenance?: boolean): string {
	if (maintenance) return "#94a3b8"; // slate-400
	switch (status) {
		case "occupied":
			return "#ef4444"; // red-500
		case "reserved":
			return "#f59e0b"; // amber-500
		case "available":
			return "#22c55e"; // green-500
		default:
			return "#94a3b8"; // maintenance / unknown
	}
}

function statusBorderColor(status?: string, maintenance?: boolean): string {
	if (maintenance) return "#64748b";
	switch (status) {
		case "occupied":
			return "#dc2626"; // red-600
		case "reserved":
			return "#d97706"; // amber-600
		case "available":
			return "#16a34a"; // green-600
		default:
			return "#64748b";
	}
}

interface ReadOnlyTableNodeProps {
	table: Table;
	isDark: boolean;
	isSelected: boolean;
	onClick: (tableId: number, screenX: number, screenY: number) => void;
}

function ReadOnlyTableNode({
	table,
	isDark,
	isSelected,
	onClick,
}: ReadOnlyTableNodeProps) {
	const { getTableStatus } = useReservations();
	const status = getTableStatus(table);
	const size = TABLE_SIZES[table.shape] ?? TABLE_SIZES.small;
	const isCircular = table.shape === "circle";
	const bgColor = isDark ? "#18181b" : "#ffffff";
	const textColor = isDark ? "#f8fafc" : "#0f172a";
	const fillOpacity = 0.18;
	const statusColor = statusFillColor(status, table.maintenance_status);
	const borderColor = isSelected
		? "#f59e0b"
		: statusBorderColor(status, table.maintenance_status);

	const handleClick = (e: KonvaEventObject<MouseEvent | TouchEvent>) => {
		const stage = e.target.getStage();
		if (!stage) return;
		const ptr = stage.getPointerPosition();
		const rect = stage.container().getBoundingClientRect();
		if (ptr) {
			onClick(table.id, rect.left + ptr.x, rect.top + ptr.y);
		}
		e.cancelBubble = true;
	};

	return (
		<Group
			x={table.pos_x}
			y={table.pos_y}
			onClick={handleClick}
			onTap={handleClick}
			onMouseEnter={(e) => {
				const stage = e.target.getStage();
				if (stage) stage.container().style.cursor = "pointer";
			}}
			onMouseLeave={(e) => {
				const stage = e.target.getStage();
				if (stage) stage.container().style.cursor = "default";
			}}
		>
			{isCircular ? (
				<>
					<Circle
						radius={40}
						fill={bgColor}
						stroke={borderColor}
						strokeWidth={isSelected ? 4 : 2.5}
						shadowColor="black"
						shadowBlur={isSelected ? 10 : 3}
						shadowOpacity={0.15}
					/>
					{/* Status tint ring */}
					<Circle radius={36} fill={statusColor} opacity={fillOpacity} />
				</>
			) : (
				<>
					<Rect
						width={size.w}
						height={size.h}
						cornerRadius={8}
						fill={bgColor}
						stroke={borderColor}
						strokeWidth={isSelected ? 4 : 2.5}
						offsetX={size.w / 2}
						offsetY={size.h / 2}
						shadowColor="black"
						shadowBlur={isSelected ? 10 : 3}
						shadowOpacity={0.15}
					/>
					{/* Status tint fill */}
					<Rect
						width={size.w - 8}
						height={size.h - 8}
						cornerRadius={6}
						fill={statusColor}
						opacity={fillOpacity}
						offsetX={(size.w - 8) / 2}
						offsetY={(size.h - 8) / 2}
					/>
				</>
			)}

			<Text
				text={table.table_number}
				fontSize={15}
				fontStyle="bold"
				fill={textColor}
				align="center"
				verticalAlign="middle"
				width={size.w}
				height={20}
				offsetX={size.w / 2}
				offsetY={10}
			/>

			<Text
				text={`${table.capacity}p`}
				fontSize={9}
				fill="#64748b"
				align="center"
				verticalAlign="middle"
				width={size.w}
				height={16}
				offsetX={size.w / 2}
				offsetY={-8}
			/>
		</Group>
	);
}

interface ReservationsFloorMapProps {
	section: Section;
	tables: Table[];
	reservations: Reservation[];
	openTableId: number | null;
	onTableClick: (tableId: number, screenX: number, screenY: number) => void;
	onStageClick: () => void;
	canCreateReservations: boolean;
	canUpdateReservations: boolean;
	canCancelReservation: boolean;
	onReserve: (tableId?: number) => void;
	onWalkIn: (tableId?: number) => void;
	onSeat: (reservation: Reservation) => void;
	onClear: (reservation: Reservation) => void;
	onCancel: (reservation: Reservation) => void;
}

export function ReservationsFloorMap({
	section,
	tables,
	openTableId,
	onTableClick,
	onStageClick,
	canCreateReservations,
	onReserve,
	onWalkIn,
}: ReservationsFloorMapProps) {
	const { resolvedTheme } = useTheme();
	const isDark = resolvedTheme === "dark";
	const containerRef = useRef<HTMLDivElement>(null);
	const [containerWidth, setContainerWidth] = useState(0);

	useEffect(() => {
		const update = () => {
			if (containerRef.current) {
				setContainerWidth(containerRef.current.clientWidth);
			}
		};
		update();
		const observer = new ResizeObserver(update);
		if (containerRef.current) observer.observe(containerRef.current);
		return () => observer.disconnect();
	}, []);

	if (containerWidth === 0) {
		return <div ref={containerRef} className="w-full min-h-[300px]" />;
	}

	// Scale the section to fit the container width, preserving aspect ratio
	const scale = Math.min(1, containerWidth / section.width);
	const stageWidth = containerWidth;
	const stageHeight = section.height * scale;

	const handleTableClick = (
		tableId: number,
		screenX: number,
		screenY: number,
	) => {
		onTableClick(tableId, screenX, screenY);
	};

	const borderColor = isDark ? "#334155" : "#cbd5e1";
	const bgFill = isDark ? "#09090b" : "#f8fafc";

	return (
		<div
			ref={containerRef}
			className="w-full overflow-hidden rounded-lg border"
		>
			<Stage
				width={stageWidth}
				height={stageHeight}
				scaleX={scale}
				scaleY={scale}
				onClick={onStageClick}
				onTap={onStageClick}
			>
				<Layer>
					{/* Section background */}
					<Rect
						x={0}
						y={0}
						width={section.width}
						height={section.height}
						fill={bgFill}
					/>
					{/* Section boundary */}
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
						<ReadOnlyTableNode
							key={table.id}
							table={table}
							isDark={isDark}
							isSelected={openTableId === table.id}
							onClick={handleTableClick}
						/>
					))}
				</Layer>
			</Stage>

			{/* Legend + quick actions */}
			<div className="flex flex-wrap items-center gap-4 px-3 py-2 text-xs text-muted-foreground border-t bg-background">
				<div className="flex items-center gap-1.5">
					<span className="size-2.5 rounded-full bg-emerald-500" />
					Available
				</div>
				<div className="flex items-center gap-1.5">
					<span className="size-2.5 rounded-full bg-red-500" />
					Occupied
				</div>
				<div className="flex items-center gap-1.5">
					<span className="size-2.5 rounded-full bg-amber-500" />
					Reserved
				</div>
				<div className="flex items-center gap-1.5">
					<span className="size-2.5 rounded-full bg-slate-400" />
					Maintenance
				</div>

				{openTableId !== null && canCreateReservations && (
					<div className="ml-auto flex items-center gap-2">
						<Button
							size="sm"
							variant="outline"
							className="h-7 text-xs"
							onClick={() => onWalkIn(openTableId)}
						>
							Walk-in
						</Button>
						<Button
							size="sm"
							className="h-7 text-xs bg-rose-600 hover:bg-rose-700 text-white"
							onClick={() => onReserve(openTableId)}
						>
							Reserve
						</Button>
					</div>
				)}
			</div>
		</div>
	);
}
