import { ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuRadioGroup,
	DropdownMenuRadioItem,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useReservations } from "./context/reservations-context";

export function SectionDropdown() {
	const { sections, activeSectionId, onSearchChange } = useReservations();

	const activeSection = sections.find(
		(section) => section.id === activeSectionId,
	);

	return (
		<DropdownMenu>
			<DropdownMenuTrigger
				render={
					<Button
						variant="outline"
						className="w-full justify-between"
						disabled={sections.length === 0}
					>
						{activeSection?.name || "Select section"}
						<ChevronDown className="ml-2 size-4 opacity-50" />
					</Button>
				}
			/>
			<DropdownMenuContent className="min-w-[220px]" align="start">
				<DropdownMenuRadioGroup
					value={activeSectionId || ""}
					onValueChange={(sectionId) =>
						onSearchChange({ section_id: sectionId })
					}
				>
					{sections.map((section) => (
						<DropdownMenuRadioItem key={section.id} value={section.id}>
							{section.name}
						</DropdownMenuRadioItem>
					))}
				</DropdownMenuRadioGroup>
			</DropdownMenuContent>
		</DropdownMenu>
	);
}
