import { ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuRadioGroup,
	DropdownMenuRadioItem,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { Section } from "@/server/api/table-planning/schema";

interface SectionDropdownProps {
	sections: Section[];
	activeSectionId?: string;
	onSectionChange: (sectionId: string) => void;
}

export function SectionDropdown({
	sections,
	activeSectionId,
	onSectionChange,
}: SectionDropdownProps) {
	const activeSection = sections.find(
		(section) => section.public_id === activeSectionId,
	);

	return (
		<DropdownMenu>
			<DropdownMenuTrigger
				render={
					<Button
						variant="outline"
						className="min-w-[180px] justify-between"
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
					onValueChange={onSectionChange}
				>
					{sections.map((section) => (
						<DropdownMenuRadioItem
							key={section.public_id}
							value={section.public_id}
						>
							{section.name}
						</DropdownMenuRadioItem>
					))}
				</DropdownMenuRadioGroup>
			</DropdownMenuContent>
		</DropdownMenu>
	);
}
