import type { BadgeMeta } from "@/lib/badge-variants";
import {
	getActiveArchivedBadgeMeta,
	getCompletedPendingBadgeMeta,
} from "@/lib/badge-variants";
import type { Customer } from "@/server/api/customers/schema";

type CustomerGender = NonNullable<Customer["gender"]>;

const customerGenderBadgeMap: Record<CustomerGender, BadgeMeta> = {
	male: { label: "Male", variant: "genderMale" },
	female: { label: "Female", variant: "genderFemale" },
	other: { label: "Other", variant: "genderOther" },
};

export function getCustomerReviewBadgeMeta(
	isCompletedReview: boolean,
): BadgeMeta {
	return getCompletedPendingBadgeMeta(isCompletedReview);
}

export function getCustomerArchivedBadgeMeta(isArchived: boolean): BadgeMeta {
	return getActiveArchivedBadgeMeta(isArchived);
}

export function getCustomerGenderBadgeMeta(
	gender: Customer["gender"],
): BadgeMeta {
	if (!gender) {
		return {
			label: "Not Set",
			variant: "warning",
		};
	}

	return (
		customerGenderBadgeMap[gender] ?? {
			label: "Not Set",
			variant: "warning",
		}
	);
}
