import { useQueryClient, useSuspenseQueries } from "@tanstack/react-query";
import { addDays, format, parseISO } from "date-fns";
import {
	createContext,
	useCallback,
	useContext,
	useMemo,
	useState,
} from "react";
import { toast } from "sonner";
import { useRestaurantPermissions } from "@/features/restaurants/hooks/use-restaurant-permissions";
import { useModal } from "@/hooks/use-modal";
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
import {
	EditReservationModal,
	type EditReservationModalPayload,
} from "../modals/edit-reservation-modal";
import type { ReservationSearchValues } from "../search";

interface ReservationsContextValue {
	publicId: string;
	restaurant: Restaurant;
	search: ReservationSearchValues;
	onSearchChange: (
		updates: Partial<ReservationSearchValues>,
		options?: { replace?: boolean },
	) => void;
	permissions: ReturnType<typeof useRestaurantPermissions>;
	sections: Section[];
	activeSectionId: string | undefined;
	activeSection: Section | undefined;
	tables: Table[];
	reservations: Reservation[];
	reservationsByTable: Record<number, Reservation[]>;
	isDrawerOpen: boolean;
	openTableId: number | null;
	setOpenTableId: (id: number | null) => void;
	shiftHours: { start: string; end: string };

	// Actions
	handleDateChange: (days: number) => void;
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
	shouldShowEmptyState: boolean;
	getTableStatus: (table: Table) => "active" | "maintenance";
	featureConfig: ReservationFeatureConfig | undefined;
}

const ReservationsContext = createContext<ReservationsContextValue | null>(
	null,
);

export function useReservations() {
	const context = useContext(ReservationsContext);
	if (!context) {
		throw new Error(
			"useReservations must be used within a ReservationsProvider",
		);
	}
	return context;
}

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
	const queryClient = useQueryClient();
	const permissions = useRestaurantPermissions(restaurant);
	const { open } = useModal();

	const activeSectionId = search.section_id;

	const [
		{ data: sectionsData },
		{ data: tablesData },
		{ data: reservationsData },
	] = useSuspenseQueries({
		queries: [
			sectionsQueryOptions(publicId),
			tablesQueryOptions(
				publicId,
				activeSectionId || "",
				search.date,
				search.shift,
			),
			reservationsListQueryOptions(publicId, {
				date: search.date,
				section_id: activeSectionId,
				shift: search.shift,
			}),
		],
	});

	const sections = sectionsData.data;
	const tables = tablesData.data;
	const reservations = reservationsData.data;

	// Index reservations by table_id for O(1) lookup
	// Exclude terminal statuses that should not appear on the timeline or floor map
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
		() => sections.find((s) => s.public_id === activeSectionId),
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

	const isDrawerOpen = search.drawer === "open";

	const getTableStatus = useCallback(
		(table: Table) => {
			return table.maintenance_status ? "maintenance" : "active";
		},
		[],
	);

	const handleDateChange = useCallback(
		(days: number) => {
			const nextDate = format(
				addDays(parseISO(search.date), days),
				"yyyy-MM-dd",
			);
			onSearchChange({ date: nextDate });
		},
		[search.date, onSearchChange],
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
					shift: search.shift,
					featureConfig,
					time: opts.time,
					defaultStatus: opts.defaultStatus,
					preselectedTableId: opts.preselectedTableId,
				},
			});
		},
		[activeSectionId, featureConfig, open, publicId, search.date, search.shift],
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
			const editPayload: EditReservationModalPayload = {
				restaurantId: publicId,
				sectionId: activeSectionId,
				shift: search.shift,
				reservation,
			};
			open({
				title: "Edit Reservation",
				description: "Update the reservation details.",
				size: "lg",
				showCloseButton: true,
				Content: EditReservationModal,
				payload: editPayload,
			});
		},
		[activeSectionId, open, publicId, search.shift],
	);

	const value = useMemo(
		() => ({
			publicId,
			restaurant,
			search,
			onSearchChange,
			permissions,
			sections,
			activeSectionId,
			activeSection,
			tables,
			reservations,
			reservationsByTable,
			isDrawerOpen,
			openTableId,
			setOpenTableId,
			shiftHours,
			handleDateChange,
			refreshTableStatuses,
			updateReservationStatus,
			handleCancelReservation,
			openReservationModal,
			onReserve,
			onWalkIn,
			openEditReservationModal,
			shouldShowEmptyState,
			getTableStatus,
			featureConfig,
		}),
		[
			publicId,
			restaurant,
			search,
			onSearchChange,
			permissions,
			sections,
			activeSectionId,
			activeSection,
			tables,
			reservations,
			reservationsByTable,
			isDrawerOpen,
			openTableId,
			shiftHours,
			handleDateChange,
			refreshTableStatuses,
			updateReservationStatus,
			handleCancelReservation,
			openReservationModal,
			onReserve,
			onWalkIn,
			openEditReservationModal,
			shouldShowEmptyState,
			getTableStatus,
			featureConfig,
		],
	);

	return (
		<ReservationsContext.Provider value={value}>
			{children}
		</ReservationsContext.Provider>
	);
}
