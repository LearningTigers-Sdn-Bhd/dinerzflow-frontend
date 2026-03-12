import { Maximize2, ZoomIn, ZoomOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
	MAX_SCALE,
	MIN_SCALE,
	useReservationsCanvasStore,
} from "../../reservations-canvas-store";

const STEP = 0.2;

interface ZoomControlsProps {
	containerWidth: number;
	containerHeight: number;
	sectionWidth: number;
	sectionHeight: number;
}

export function ZoomControls({
	containerWidth,
	containerHeight,
	sectionWidth,
	sectionHeight,
}: ZoomControlsProps) {
	const scale = useReservationsCanvasStore((s) => s.scale);
	const setScale = useReservationsCanvasStore((s) => s.setScale);

	const handleZoomIn = () => {
		setScale(Math.min(MAX_SCALE, scale + STEP));
	};

	const handleZoomOut = () => {
		setScale(Math.max(MIN_SCALE, scale - STEP));
	};

	const handleFit = () => {
		const scaledW = sectionWidth * 1;
		const scaledH = sectionHeight * 1;
		const centeredX =
			scaledW < containerWidth ? (containerWidth - scaledW) / 2 : 0;
		const centeredY =
			scaledH < containerHeight ? (containerHeight - scaledH) / 2 : 0;
		useReservationsCanvasStore.setState({
			scale: 1,
			offsetX: centeredX,
			offsetY: centeredY,
		});
	};

	return (
		<div className="absolute bottom-3 left-3 z-10 flex items-center gap-1 bg-background/90 backdrop-blur-sm border rounded-lg shadow-sm p-1">
			<Button
				variant="ghost"
				size="icon"
				className="size-7"
				onClick={handleZoomOut}
				disabled={scale <= MIN_SCALE}
				aria-label="Zoom out"
			>
				<ZoomOut className="size-3.5" />
			</Button>

			<span className="text-xs font-medium tabular-nums w-9 text-center text-muted-foreground select-none">
				{Math.round(scale * 100)}%
			</span>

			<Button
				variant="ghost"
				size="icon"
				className="size-7"
				onClick={handleZoomIn}
				disabled={scale >= MAX_SCALE}
				aria-label="Zoom in"
			>
				<ZoomIn className="size-3.5" />
			</Button>

			<div className="w-px h-4 bg-border mx-0.5" />

			<Button
				variant="ghost"
				size="icon"
				className="size-7"
				onClick={handleFit}
				aria-label="Reset view"
			>
				<Maximize2 className="size-3.5" />
			</Button>
		</div>
	);
}
