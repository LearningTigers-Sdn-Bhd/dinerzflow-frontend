import { useAuth } from "@/components/provider/auth-provider";

export function useUserPermissions() {
	const { session } = useAuth();

	const isSuperAdmin = session?.role === "super_admin";
	const isSystemAdmin = session?.role === "admin";
	const isMember = session?.role === "member";

	// organizer is reserved for a future role with distinct permissions.
	// Currently treated identically to member by the backend — no extra access is granted.
	const isOrganizer = session?.role === "organizer";

	const isSystemStaff = isSuperAdmin || isSystemAdmin;

	return {
		role: session?.role,
		isSuperAdmin,
		isSystemAdmin,
		isMember,
		isOrganizer,
		isSystemStaff,
		canCreateRestaurant: isSystemStaff,
	};
}
