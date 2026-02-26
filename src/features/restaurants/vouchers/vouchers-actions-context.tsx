import { createContext, type ReactNode, useContext } from "react";
import type { Voucher } from "@/server/api/vouchers/schema";

export type VouchersPermissions = {
	canCreateVouchers: boolean;
	canEditVouchers: boolean;
	canArchiveVouchers: boolean;
	canForceDeleteVouchers: boolean;
};

export type VouchersActionsContextValue = {
	openCreateModal: () => void;
	openEditModal: (voucher: Voucher) => void;
	openArchiveConfirm: (voucher: Voucher) => void;
	openRestoreConfirm: (voucher: Voucher) => void;
	openForceDeleteConfirm: (voucher: Voucher) => void;
	openBulkArchiveConfirm: (ids: string[], onSuccess?: () => void) => void;
	openBulkRestoreConfirm: (ids: string[], onSuccess?: () => void) => void;
	openBulkForceDeleteConfirm: (ids: string[], onSuccess?: () => void) => void;
	permissions: VouchersPermissions;
};

const VouchersActionsContext =
	createContext<VouchersActionsContextValue | null>(null);

export function VouchersActionsProvider({
	value,
	children,
}: {
	value: VouchersActionsContextValue;
	children: ReactNode;
}) {
	return (
		<VouchersActionsContext.Provider value={value}>
			{children}
		</VouchersActionsContext.Provider>
	);
}

export function useVouchersActions() {
	const context = useContext(VouchersActionsContext);

	if (!context) {
		throw new Error(
			"useVouchersActions must be used within VouchersActionsProvider",
		);
	}

	return context;
}
