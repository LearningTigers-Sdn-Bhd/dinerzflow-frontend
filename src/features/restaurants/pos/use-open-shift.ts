import { useQuery } from "@tanstack/react-query";
import { useEffect, useRef } from "react";
import { useModal } from "@/hooks/use-modal";
import { posShiftQueryOptions, usePosShiftAction } from "@/server/api/pos";
import { FieldsModal } from "./modals/form-modal";
import { usePosRegister } from "./use-pos-register";

/** Asks for the cash in the drawer, then opens a shift on this device's till. */
export function useOpenShift(publicId: string) {
	const { open } = useModal();
	const { register } = usePosRegister(publicId);
	const action = usePosShiftAction(publicId);

	return () =>
		open({
			title: `Open a shift on ${register?.name}`,
			description:
				"Without an open shift you cannot take payments or give refunds. Staff can still take orders.",
			Content: FieldsModal,
			payload: {
				fields: [
					{
						name: "opening_cash",
						label: "Cash in the drawer (RM)",
						type: "money",
					},
				],
				submitLabel: "Open shift",
				cancelLabel: "Take orders only",
				onSubmit: ({ opening_cash }) =>
					action.mutateAsync({
						type: "open",
						opening_cash,
						register_id: register?.id,
					}),
			},
		});
}

/** Asks once when the till has no shift, and again after a shift closes. */
export function useShiftPrompt(publicId: string, isSelling: boolean) {
	const { register } = usePosRegister(publicId);
	const { data: shift } = useQuery({
		...posShiftQueryOptions(publicId, register?.id),
		enabled: Boolean(register),
	});
	const openShift = useOpenShift(publicId);
	const hasAsked = useRef(false);

	useEffect(() => {
		if (shift) hasAsked.current = false;
		if (shift !== null || !isSelling || hasAsked.current) return;
		hasAsked.current = true;
		openShift();
	});
}
