import {
	useQuery,
	useQueryClient,
	useSuspenseQuery,
} from "@tanstack/react-query";
import { addDays, format, parseISO } from "date-fns";
import {
	createContext,
	useCallback,
	useContext,
	useEffect,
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
	ReservationFormOutput,
} from "@/server/api/table-reservations/schema";
import { CreateReservationModal } from "../modals/create-reservation-modal";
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
	isDrawerOpen: boolean;
	openTableId: number | null;
	setOpenTableId: (id: number | null) => void;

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
	}) => void;
	onReserve: (tableId?: number) => void;
	onWalkIn: (tableId?: number) => void;
	shouldShowEmptyState: boolean;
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

	const { data: sectionsData } = useSuspenseQuery(
		sectionsQueryOptions(publicId),
	);
	const sections = sectionsData.data;

	const selectedSectionId = search.section_id ?? undefined;
	const fallbackSectionId = sections[0]?.public_id;
	const activeSectionId =
		selectedSectionId &&
		sections.some((section) => section.public_id === selectedSectionId)
			? selectedSectionId
			: fallbackSectionId;

	useEffect(() => {
		if (!fallbackSectionId) return;

		if (!selectedSectionId || selectedSectionId !== activeSectionId) {
			onSearchChange({ section_id: activeSectionId }, { replace: true });
		}
	}, [activeSectionId, fallbackSectionId, onSearchChange, selectedSectionId]);

	const { data: tablesData } = useQuery({
		...tablesQueryOptions(
			publicId,
			activeSectionId || "",
			search.date,
			search.shift,
			search.time,
		),
		enabled: Boolean(activeSectionId),
	});

	const { data: reservationsData } = useQuery({
		...reservationsListQueryOptions(publicId, {
			date: search.date,
			section_id: activeSectionId,
			shift: search.shift,
		}),
		enabled: Boolean(activeSectionId),
	});

	const updateReservation = useUpdateReservationMutation(publicId);
	const cancelReservation = useDeleteReservationMutation(publicId);

	const tables = tablesData?.data ?? [];
	const reservations = reservationsData?.data ?? [];
	const isDrawerOpen = search.drawer === "open";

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
		await queryClient.invalidateQueries({ queryKey: tablePlanningKeys.all });
	}, [queryClient]);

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
			updateReservation,
			refreshTableStatuses,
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
					time: search.time,
					defaultStatus: opts.defaultStatus,
					preselectedTableId: opts.preselectedTableId,
				},
			});
		},
		[activeSectionId, open, publicId, search.date, search.shift, search.time],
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

	const shouldShowEmptyState = sections.length === 0;
	const activeSection = sections.find((s) => s.public_id === activeSectionId);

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
			isDrawerOpen,
			openTableId,
			setOpenTableId,
			handleDateChange,
			refreshTableStatuses,
			updateReservationStatus,
			handleCancelReservation,
			openReservationModal,
			onReserve,
			onWalkIn,
			shouldShowEmptyState,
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
			isDrawerOpen,
			openTableId,
			handleDateChange,
			refreshTableStatuses,
			updateReservationStatus,
			handleCancelReservation,
			openReservationModal,
			onReserve,
			onWalkIn,
			shouldShowEmptyState,
		],
	);

	return (
		<ReservationsContext.Provider value={value}>
			{children}
		</ReservationsContext.Provider>
	);
}
