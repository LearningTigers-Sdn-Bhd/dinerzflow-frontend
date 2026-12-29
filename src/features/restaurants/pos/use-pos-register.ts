import { useQuery } from "@tanstack/react-query";
import { useSyncExternalStore } from "react";
import { posRegistersQueryOptions } from "@/server/api/pos";
import { readSetting, subscribeToSettings, writeSetting } from "./device";

/** The till this device takes money for. Remembered in the browser, since the till is a place and not a person. */
export function usePosRegister(restaurantId: string) {
	const key = `register:${restaurantId}`;
	const stored = useSyncExternalStore(
		subscribeToSettings,
		() => readSetting(key),
		() => null,
	);
	const { data: registers = [] } = useQuery(
		posRegistersQueryOptions(restaurantId),
	);
	const register =
		registers.find((candidate) => String(candidate.id) === stored) ??
		registers.find((candidate) => candidate.has_open_shift) ??
		registers[0];

	return {
		registers,
		register,
		choose: (id: number) => writeSetting(key, String(id)),
	};
}
