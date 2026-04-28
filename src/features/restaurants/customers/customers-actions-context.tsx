import { createFeatureContext } from "@/lib/create-feature-context";
import type { Customer } from "@/server/api/customers/schema";

export type CustomersPermissions = {
	canCreateCustomers: boolean;
	canEditCustomers: boolean;
	canArchiveCustomers: boolean;
	canForceDeleteCustomers: boolean;
	hasPosIntegration: boolean;
};

export type CustomersActionsContextValue = {
	openCreateModal: () => void;
	openEditModal: (customer: Customer) => void;
	openArchiveConfirm: (customer: Customer) => void;
	openRestoreConfirm: (customer: Customer) => void;
	openForceDeleteConfirm: (customer: Customer) => void;
	openVouchersModal: (customer: Customer) => void;
	openLoyaltyPointsModal: (customer: Customer) => void;
	openReviewModal: (customer: Customer) => void;
	openExportModal: () => void;
	openImportModal: () => void;
	openBulkArchiveConfirm: (ids: string[], onSuccess?: () => void) => void;
	openBulkRestoreConfirm: (ids: string[], onSuccess?: () => void) => void;
	openBulkForceDeleteConfirm: (ids: string[], onSuccess?: () => void) => void;
	permissions: CustomersPermissions;
};

export const [useCustomersActions, CustomersActionsProvider] =
	createFeatureContext<CustomersActionsContextValue>("CustomersActions");
