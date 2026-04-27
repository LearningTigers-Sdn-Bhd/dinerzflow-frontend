import {
	useQueries,
	useQueryClient,
	useSuspenseQuery,
} from "@tanstack/react-query";
import {
	createContext,
	useCallback,
	useContext,
	useMemo,
	useState,
} from "react";
import { toast } from "sonner";
import {
	type ReservationPermissions,
	useReservationPermissions,
} from "@/features/restaurants/table-reservations/hooks/use-reservation-permissions";
import { useModal } from "@/hooks/use-modal";
import { addDaysInZone, UI_TIME_ZONE } from "@/lib/datetime";
import type { Restaurant } from "@/server/api/restaurants/schema";
import {
	sectionsQueryOptions,
	tablePlanningKeys,
	tablesQueryOptions,
} from "@/server/api/table-planning";
import type { Section, Table } from "@/server/api/table-planning/schema";
import {
	reservationsListQueryOptions,
	useDeleteReservationMutation,
	useUpdateReservationMutation,
} from "@/server/api/table-reservations";
import type {
	Reservation,
	ReservationFeatureConfig,
	ReservationFormOutput,
} from "@/server/api/table-reservations/schema";
import { DEFAULT_SHIFT_BOUNDARIES } from "../lib/time-utils";
import { CreateReservationModal } from "../modals/create-reservation-modal";
import { EditReservationModal } from "../modals/edit-reservation-modal";
import { ExtendDurationModal } from "../modals/extend-duration-modal";
import type { ReservationSearchValues } from "../search";

// ── Data Context (Stable Data) ────────────────────────────────────────────────

interface ReservationsDataContextValue {
	publicId: string;
	restaurant: Restaurant;
	permissions: ReservationPermissions;
	sections: Section[];
	tables: Table[];
	reservations: Reservation[];
	reservationsByTable: Record<number, Reservation[]>;
	shiftHours: { start: string; end: string };
	featureConfig: ReservationFeatureConfig | undefined;
	restaurantTimezone: string;
	shouldShowEmptyState: boolean;
	isLoading: boolean;

	// Actions (Referentially stable)
	refreshTableStatuses: () => Promise<void>;
	updateReservationStatus: (
		reservation: Reservation,
		status: ReservationFormOutput["status"],
	) => Promise<void>;
	handleCancelReservation: (reservation: Reservation) => Promise<void>;
	openReservationModal: (opts: {
		defaultStatus: "pending" | "seated";
		preselectedTableId?: number;
		time?: string;
	}) => void;
	onReserve: (tableId?: number) => void;
	onWalkIn: (tableId?: number) => void;
	openEditReservationModal: (reservation: Reservation) => void;
	openExtendDurationModal: (reservation: Reservation) => void;
	getTableStatus: (table: Table) => "active" | "maintenance";
}

const ReservationsDataContext =
	createContext<ReservationsDataContextValue | null>(null);

// ── UI Context (Volatile State) ───────────────────────────────────────────────

interface ReservationsUIContextValue {
	search: ReservationSearchValues;
	onSearchChange: (
		updates: Partial<ReservationSearchValues>,
		options?: { replace?: boolean },
	) => void;
	activeSectionId: string | undefined;
	activeSection: Section | undefined;
	isDrawerOpen: boolean;
	setIsDrawerOpen: (open: boolean) => void;
	openTableId: number | null;
	setOpenTableId: (id: number | null) => void;
	handleDateChange: (days: number) => void;
}

const ReservationsUIContext = createContext<ReservationsUIContextValue | null>(
	null,
);

// ── Combined Hook ─────────────────────────────────────────────────────────────

export function useReservations() {
	const data = useContext(ReservationsDataContext);
	const ui = useContext(ReservationsUIContext);

	if (!data || !ui) {
		throw new Error(
			"useReservations must be used within a ReservationsProvider",
		);
	}

	return { ...data, ...ui };
}

// ── Provider ──────────────────────────────────────────────────────────────────

interface ReservationsProviderProps {
	children: React.ReactNode;
	publicId: string;
	restaurant: Restaurant;
	search: ReservationSearchValues;
	onSearchChange: (
		updates: Partial<ReservationSearchValues>,
		options?: { replace?: boolean },
	) => void;
}

export function ReservationsProvider({
	children,
	publicId,
	restaurant,
	search,
	onSearchChange,
}: ReservationsProviderProps) {
	const [openTableId, setOpenTableId] = useState<number | null>(null);
	const [isDrawerOpen, setIsDrawerOpen] = useState(false);
	const queryClient = useQueryClient();
	const permissions = useReservationPermissions(restaurant.id);
	const { open } = useModal();

	const activeSectionId = search.section_id;
	const restaurantTimezone = restaurant.timezone || UI_TIME_ZONE;

	const { data: sectionsData } = useSuspenseQuery(
		sectionsQueryOptions(publicId),
	);
	const sections = sectionsData.data;

	const [
		{ data: tablesData, isPending: isTablesPending },
		{ data: reservationsData, isPending: isReservationsPending },
	] = useQueries({
		queries: [
			{
				...tablesQueryOptions(
					publicId,
					activeSectionId || "",
					search.date,
					search.shift,
				),
				enabled: !!activeSectionId,
			},
			{
				...reservationsListQueryOptions(publicId, {
					date: search.date,
					section_id: activeSectionId,
					shift: search.shift,
				}),
				enabled: !!activeSectionId,
			},
		],
	});

	const tables = tablesData?.data ?? [];
	const reservations = reservationsData?.data ?? [];
	const isLoading = isTablesPending || isReservationsPending;

	const reservationsByTable = useMemo(() => {
		const indexed: Record<number, Reservation[]> = {};
		for (const res of reservations) {
			if (res.status === "cleared" || res.status === "cancelled") continue;
			const tableIds = res.tables.map((t) => t.id);
			for (const tableId of tableIds) {
				if (!indexed[tableId]) {
					indexed[tableId] = [];
				}
				indexed[tableId].push(res);
			}
		}
		return indexed;
	}, [reservations]);

	const activeSection = useMemo(
		() => sections.find((s) => s.id === activeSectionId),
		[sections, activeSectionId],
	);

	const shouldShowEmptyState = sections.length === 0;

	const featureConfig = useMemo(() => {
		const feature = restaurant.features?.find(
			(f) => f.feature === "table_reservation",
		);
		return feature?.config as ReservationFeatureConfig | undefined;
	}, [restaurant.features]);

	const shiftHours = useMemo(() => {
		const config = featureConfig;
		const boundaries = config?.shift_boundaries;

		let start = DEFAULT_SHIFT_BOUNDARIES.lunch_start_hour;
		let end = DEFAULT_SHIFT_BOUNDARIES.dinner_end_hour;

		if (search.shift === "breakfast") {
			start = config?.open_hour || DEFAULT_SHIFT_BOUNDARIES.open_hour;
			end =
				boundaries?.breakfast_end_hour ||
				DEFAULT_SHIFT_BOUNDARIES.breakfast_end_hour;
		} else if (search.shift === "lunch") {
			start =
				boundaries?.lunch_start_hour ||
				DEFAULT_SHIFT_BOUNDARIES.lunch_start_hour;
			end =
				boundaries?.lunch_end_hour || DEFAULT_SHIFT_BOUNDARIES.lunch_end_hour;
		} else if (search.shift === "dinner") {
			start =
				boundaries?.dinner_start_hour ||
				DEFAULT_SHIFT_BOUNDARIES.dinner_start_hour;
			end = config?.close_hour || DEFAULT_SHIFT_BOUNDARIES.close_hour;
		}

		return { start, end };
	}, [featureConfig, search.shift]);

	const updateReservation = useUpdateReservationMutation(publicId);
	const cancelReservation = useDeleteReservationMutation(publicId);

	const getTableStatus = useCallback((table: Table) => {
		return table.maintenance_status ? "maintenance" : "active";
	}, []);

	const handleDateChange = useCallback(
		(days: number) => {
			const nextDate = addDaysInZone(search.date, days, restaurantTimezone);
			onSearchChange({ date: nextDate });
		},
		[search.date, onSearchChange, restaurantTimezone],
	);

	const refreshTableStatuses = useCallback(async () => {
		await queryClient.invalidateQueries({
			queryKey: tablePlanningKeys.tables(publicId, activeSectionId ?? ""),
		});
	}, [queryClient, publicId, activeSectionId]);

	const updateReservationStatus = useCallback(
		async (
			reservation: Reservation,
			status: ReservationFormOutput["status"],
		) => {
			if (!permissions.canUpdateReservations) return;
			try {
				await updateReservation.mutateAsync({
					id: reservation.id,
					values: { status },
				});
				await refreshTableStatuses();
				toast.success("Reservation updated");
				setOpenTableId(null);
			} catch {
				toast.error("Failed to update reservation");
			}
		},
		[
			permissions.canUpdateReservations,
			refreshTableStatuses,
			updateReservation,
		],
	);

	const handleCancelReservation = useCallback(
		async (reservation: Reservation) => {
			if (!permissions.canCancelReservation) return;
			try {
				await cancelReservation.mutateAsync(reservation.id);
				await refreshTableStatuses();
				toast.success("Reservation cancelled");
				setOpenTableId(null);
			} catch {
				toast.error("Failed to cancel reservation");
			}
		},
		[permissions.canCancelReservation, cancelReservation, refreshTableStatuses],
	);

	const openReservationModal = useCallback(
		(opts: {
			defaultStatus: "pending" | "seated";
			preselectedTableId?: number;
			time?: string;
		}) => {
			if (!activeSectionId) return;
			open({
				title: opts.defaultStatus === "seated" ? "Walk-in" : "New Reservation",
				description: "Fill in the reservation details.",
				size: "lg",
				showCloseButton: true,
				Content: CreateReservationModal,
				payload: {
					restaurantId: publicId,
					sectionId: activeSectionId,
					date: search.date,
					timezone: restaurantTimezone,
					shift: search.shift,
					featureConfig,
					time: opts.time,
					defaultStatus: opts.defaultStatus,
					preselectedTableId: opts.preselectedTableId,
				},
			});
		},
		[
			activeSectionId,
			featureConfig,
			open,
			publicId,
			search.date,
			search.shift,
			restaurantTimezone,
		],
	);

	const onReserve = useCallback(
		(tableId?: number) => {
			openReservationModal({
				defaultStatus: "pending",
				preselectedTableId: typeof tableId === "number" ? tableId : undefined,
			});
		},
		[openReservationModal],
	);

	const onWalkIn = useCallback(
		(tableId?: number) => {
			openReservationModal({
				defaultStatus: "seated",
				preselectedTableId: typeof tableId === "number" ? tableId : undefined,
			});
		},
		[openReservationModal],
	);

	const openEditReservationModal = useCallback(
		(reservation: Reservation) => {
			if (!activeSectionId) return;
			open({
				title: "Edit Reservation",
				description: "Update the reservation details.",
				size: "lg",
				showCloseButton: true,
				Content: EditReservationModal,
				payload: {
					restaurantId: publicId,
					sectionId: activeSectionId,
					timezone: restaurantTimezone,
					shift: search.shift,
					reservation,
				},
			});
		},
		[activeSectionId, open, publicId, restaurantTimezone, search.shift],
	);

	const openExtendDurationModal = useCallback(
		(reservation: Reservation) => {
			open({
				title: "Extend Duration",
				description: "Extend the booking duration for this table.",
				size: "sm",
				showCloseButton: true,
				Content: ExtendDurationModal,
				payload: {
					restaurantId: publicId,
					reservationPublicId: String(reservation.id),
					onSubmit: async () => {
						// Logic to refetch or update after extension if needed
					},
				},
			});
		},
		[open, publicId],
	);

	const dataValue = useMemo(
		() => ({
			publicId,
			restaurant,
			permissions,
			sections,
			tables,
			reservations,
			reservationsByTable,
			shiftHours,
			featureConfig,
			restaurantTimezone,
			shouldShowEmptyState,
			isLoading,
			refreshTableStatuses,
			updateReservationStatus,
			handleCancelReservation,
			openReservationModal,
			onReserve,
			onWalkIn,
			openEditReservationModal,
			openExtendDurationModal,
			getTableStatus,
		}),
		[
			publicId,
			restaurant,
			permissions,
			sections,
			tables,
			reservations,
			reservationsByTable,
			shiftHours,
			featureConfig,
			restaurantTimezone,
			shouldShowEmptyState,
			isLoading,
			refreshTableStatuses,
			updateReservationStatus,
			handleCancelReservation,
			openReservationModal,
			onReserve,
			onWalkIn,
			openEditReservationModal,
			openExtendDurationModal,
			getTableStatus,
		],
	);

	const uiValue = useMemo(
		() => ({
			search,
			onSearchChange,
			activeSectionId,
			activeSection,
			isDrawerOpen,
			setIsDrawerOpen,
			openTableId,
			setOpenTableId,
			handleDateChange,
		}),
		[
			search,
			onSearchChange,
			activeSectionId,
			activeSection,
			isDrawerOpen,
			openTableId,
			handleDateChange,
		],
	);

	return (
		<ReservationsDataContext.Provider value={dataValue}>
			<ReservationsUIContext.Provider value={uiValue}>
				{children}
			</ReservationsUIContext.Provider>
		</ReservationsDataContext.Provider>
	);
}
