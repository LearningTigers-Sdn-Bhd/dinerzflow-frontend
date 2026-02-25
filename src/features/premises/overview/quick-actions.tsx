import { Archive, RotateCcw, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { Premise } from "@/server/api/premises/schema";
import { usePremisesMutations } from "../entry/hooks/use-mutations";

export function QuickActions({ premise }: { premise: Premise }) {
	const { openArchiveConfirm, openRestoreConfirm, openForceDeleteConfirm } =
		usePremisesMutations();
	const isArchived = premise.deleted_at !== null;

	return (
		<Card>
			<CardHeader>
				<CardTitle className="text-sm font-medium">Quick Actions</CardTitle>
			</CardHeader>
			<CardContent className="flex flex-col gap-2">
				{isArchived ? (
					<>
						<Button
							variant="outline"
							className="justify-start"
							onClick={() => openRestoreConfirm(premise)}
						>
							<RotateCcw className="mr-2 h-4 w-4" />
							Restore Premise
						</Button>
						<Button
							variant="destructive"
							className="justify-start"
							onClick={() => openForceDeleteConfirm(premise)}
						>
							<Trash2 className="mr-2 h-4 w-4" />
							Delete Permanently
						</Button>
					</>
				) : (
					<Button
						variant="outline"
						className="justify-start text-destructive hover:bg-destructive/10 hover:text-destructive"
						onClick={() => openArchiveConfirm(premise)}
					>
						<Archive className="mr-2 h-4 w-4" />
						Archive Premise
					</Button>
				)}
			</CardContent>
		</Card>
	);
}
