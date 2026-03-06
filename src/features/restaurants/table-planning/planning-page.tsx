import { useQueryClient } from "@tanstack/react-query";
import { LayoutPanelTop } from "lucide-react";
import { Heading } from "@/components/ui/heading";
import type { Restaurant } from "@/server/api/restaurants/schema";
import { tablesQueryOptions } from "@/server/api/table-planning";
import type { Table } from "@/server/api/table-planning/schema";
import { PlanningCanvas } from "./components/planning-canvas";
import { PlanningToolbar } from "./components/planning-toolbar";
import { TablePopover } from "./components/table-popover";
import {
	TablePlanningProvider,
	useTablePlanning,
} from "./context/table-planning-context";
import { useTablePlanningStore } from "./store";

interface PlanningPageProps {
	publicId: string;
	restaurant: Restaurant;
}

export function PlanningPage({ publicId, restaurant }: PlanningPageProps) {
	return (
		<TablePlanningProvider publicId={publicId} restaurant={restaurant}>
			<PlanningPageInner publicId={publicId} />
		</TablePlanningProvider>
	);
}

function PlanningPageInner({ publicId }: { publicId: string }) {
	const { activeSection, permissions } = useTablePlanning();
	const activeSectionId = useTablePlanningStore((s) => s.activeSectionId);
	const selectedTableId = useTablePlanningStore((s) => s.selectedTableId);

	// Read the selected table directly from the cache that TablesLayer already
	// populated — no extra network request or Suspense boundary needed.
	const queryClient = useQueryClient();
	const selectedTable = (() => {
		if (!activeSectionId || selectedTableId === null) return undefined;
		const cached = queryClient.getQueryData<{ data: Table[] }>(
			tablesQueryOptions(publicId, activeSectionId).queryKey,
		);
		return cached?.data.find((t) => t.id === selectedTableId);
	})();

	return (
		<div className="space-y-6 flex flex-col h-full relative">
			<Heading
				title="Table Planning"
				description="Design and manage your restaurant floor plans and table layouts."
				icon={LayoutPanelTop}
			/>

			<PlanningToolbar />

			<div className="flex-1 relative flex overflow-hidden border-2 rounded-xl bg-muted/5 min-h-[400px] sm:min-h-[600px]">
				<div className="flex-1 relative">
					<PlanningCanvas publicId={publicId} activeSection={activeSection} />
				</div>
			</div>

			{activeSectionId && (
				<TablePopover selectedTable={selectedTable} permissions={permissions} />
			)}
		</div>
	);
}
