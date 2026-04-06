import type { BadgeVariant } from "@/components/ui/badge";

export type BadgeMeta = {
	label: string;
	variant: BadgeVariant;
};

export function getBooleanBadgeMeta(
	value: boolean,
	options: {
		trueLabel: string;
		falseLabel: string;
		trueVariant?: BadgeVariant;
		falseVariant?: BadgeVariant;
	},
): BadgeMeta {
	return {
		label: value ? options.trueLabel : options.falseLabel,
		variant: value
			? (options.trueVariant ?? "default")
			: (options.falseVariant ?? "outline"),
	};
}

export function getCompletedPendingBadgeMeta(isCompleted: boolean): BadgeMeta {
	return getBooleanBadgeMeta(isCompleted, {
		trueLabel: "Completed",
		falseLabel: "Pending",
		trueVariant: "success",
		falseVariant: "warning",
	});
}

export function getActiveArchivedBadgeMeta(isArchived: boolean): BadgeMeta {
	return getBooleanBadgeMeta(!isArchived, {
		trueLabel: "Active",
		falseLabel: "Archived",
		trueVariant: "success",
		falseVariant: "info",
	});
}
