import type { Row } from "@tanstack/react-table";
import {
	type MouseEvent,
	type PointerEvent,
	useCallback,
	useEffect,
	useRef,
} from "react";
import { useDataTableContext } from "@/components/data-table";
import type { Voucher } from "@/server/api/vouchers/schema";

const SELECT_HOLD_DURATION = 450;
const HOLD_EXCLUDE_SELECTOR =
	"button, a, input, textarea, select, [role='button'], [data-no-select-hold]";

export function useVouchersMobileSelection() {
	const { config } = useDataTableContext<Voucher>();
	const longPressTimerRef = useRef<number | null>(null);
	const didLongPressRef = useRef(false);

	const clearLongPressTimer = useCallback(() => {
		if (longPressTimerRef.current !== null) {
			window.clearTimeout(longPressTimerRef.current);
			longPressTimerRef.current = null;
		}
	}, []);

	useEffect(() => {
		return () => clearLongPressTimer();
	}, [clearLongPressTimer]);

	const startRowHold = useCallback(
		(row: Row<Voucher>, event: PointerEvent<HTMLDivElement>) => {
			const target = event.target as HTMLElement;
			if (target.closest(HOLD_EXCLUDE_SELECTOR)) {
				return;
			}

			clearLongPressTimer();
			didLongPressRef.current = false;
			longPressTimerRef.current = window.setTimeout(() => {
				row.toggleSelected(!row.getIsSelected());
				didLongPressRef.current = true;
				longPressTimerRef.current = null;
			}, SELECT_HOLD_DURATION);
		},
		[clearLongPressTimer],
	);

	const getCardSelectionHandlers = useCallback(
		(row: Row<Voucher>, hasSelectionMode: boolean) => ({
			onPointerDown: (event: PointerEvent<HTMLDivElement>) =>
				startRowHold(row, event),
			onPointerUp: clearLongPressTimer,
			onPointerCancel: clearLongPressTimer,
			onPointerLeave: clearLongPressTimer,
			onClick: (event: MouseEvent<HTMLDivElement>) => {
				if (didLongPressRef.current) {
					didLongPressRef.current = false;
					return;
				}

				const target = event.target as HTMLElement;
				if (target.closest(HOLD_EXCLUDE_SELECTOR)) {
					return;
				}

				if (hasSelectionMode) {
					row.toggleSelected(!row.getIsSelected());
				} else {
					config?.onRowClick?.(row.original);
				}
			},
			onContextMenu: (event: MouseEvent<HTMLDivElement>) => {
				if (row.getIsSelected()) {
					event.preventDefault();
				}
			},
		}),
		[clearLongPressTimer, startRowHold, config?.onRowClick],
	);

	return {
		getCardSelectionHandlers,
	};
}
