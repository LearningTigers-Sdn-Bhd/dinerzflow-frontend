import { useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useModal } from "@/hooks/use-modal";
import { posKeys } from "@/server/api/pos";
import {
	sectionsQueryOptions,
	tablePlanningKeys,
	tablesQueryOptions,
	useCreateSectionMutation,
	useCreateTableMutation,
} from "@/server/api/table-planning";
import { FieldsModal } from "./modals/form-modal";

/** Adds tables for restaurants that do not use the reservation floor plan. */
export function TableSetup({ publicId }: { publicId: string }) {
	const { data: sections } = useSuspenseQuery(sectionsQueryOptions(publicId));
	// An empty section id lists every table of the restaurant.
	const { data: tables } = useSuspenseQuery(tablesQueryOptions(publicId, ""));
	const queryClient = useQueryClient();
	const { open } = useModal();
	const createSection = useCreateSectionMutation(publicId);
	const createTable = useCreateTableMutation(publicId);
	const reload = () =>
		Promise.all([
			queryClient.invalidateQueries({ queryKey: tablePlanningKeys.all }),
			queryClient.invalidateQueries({ queryKey: posKeys.all(publicId) }),
		]);
	const showError = (error: Error) => {
		toast.error(error.message);
		throw error;
	};

	const addSection = () =>
		open({
			title: "New section",
			Content: FieldsModal,
			payload: {
				fields: [{ name: "name", label: "Name", placeholder: "Main hall" }],
				submitLabel: "Add section",
				onSubmit: ({ name }) =>
					createSection
						.mutateAsync({ name, width: 800, height: 600 })
						.catch(showError),
			},
		});

	const addTable = (sectionId: string, count: number) =>
		open({
			title: "New table",
			Content: FieldsModal,
			payload: {
				fields: [
					{ name: "table_number", label: "Table number" },
					{
						name: "capacity",
						label: "Seats",
						type: "count",
						defaultValue: "4",
					},
				],
				submitLabel: "Add table",
				onSubmit: async ({ table_number, capacity }) => {
					await createTable
						.mutateAsync({
							sectionId,
							values: {
								table_number,
								capacity: Number(capacity),
								shape: "small",
								maintenance_status: false,
								// Side by side on the floor plan, not on top of each other.
								pos_x: 50 + (count % 5) * 140,
								pos_y: 50 + Math.floor(count / 5) * 140,
							},
						})
						.catch(showError);
					await reload();
				},
			},
		});

	return (
		<div className="flex flex-wrap gap-2">
			{sections.data.map((section) => (
				<Button
					key={section.id}
					variant="outline"
					onClick={() =>
						addTable(
							section.id,
							// The API sends the section's public id here, although the type says number.
							tables.data.filter(
								(table) => String(table.section_id) === section.id,
							).length,
						)
					}
				>
					Add table to {section.name}
				</Button>
			))}
			<Button variant="outline" onClick={addSection}>
				Add section
			</Button>
		</div>
	);
}
