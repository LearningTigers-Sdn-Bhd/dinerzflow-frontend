import type { KonvaEventObject } from "konva/lib/Node";
import { Circle, Group, Rect, Text } from "react-konva";
import type { Table } from "@/server/api/table-planning/schema";

const TABLE_SIZES: Record<string, { w: number; h: number }> = {
	small: { w: 80, h: 80 },
	long: { w: 120, h: 60 },
	circle: { w: 80, h: 80 },
};

type TableStatus = "active" | "maintenance";

function statusFillColor(status: TableStatus): string {
	if (status === "maintenance") return "#ef4444"; // red-500
	return "#94a3b8"; // slate-400
}

function statusBorderColor(isSelected: boolean, maintenance?: boolean): string {
	if (isSelected) return "#f59e0b"; // amber-500
	if (maintenance) return "#dc2626"; // red-600
	return "#64748b"; // slate-500
}

interface TableNodeProps {
	table: Table;
	isDark: boolean;
	isSelected: boolean;
	status: TableStatus;
	onClick: (tableId: number) => void;
}

export function TableNode({
	table,
	isDark,
	isSelected,
	status,
	onClick,
}: TableNodeProps) {
	const size = TABLE_SIZES[table.shape] ?? TABLE_SIZES.small;
	const isCircular = table.shape === "circle";
	const bgColor = isDark ? "#18181b" : "#ffffff";
	const textColor = isDark ? "#f8fafc" : "#0f172a";
	const fillOpacity = 0.25;
	const statusColor = statusFillColor(status);
	const borderColor = statusBorderColor(isSelected, table.maintenance_status);

	const handleClick = (e: KonvaEventObject<MouseEvent | TouchEvent>) => {
		onClick(table.id);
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
						strokeWidth={isSelected ? 4 : 2}
						shadowColor="black"
						shadowBlur={isSelected ? 10 : 2}
						shadowOpacity={0.1}
					/>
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
						strokeWidth={isSelected ? 4 : 2}
						offsetX={size.w / 2}
						offsetY={size.h / 2}
						shadowColor="black"
						shadowBlur={isSelected ? 10 : 2}
						shadowOpacity={0.1}
					/>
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
