import { useAuth } from "@/components/provider/auth-provider";

export function useUserPermissions() {
	const { session } = useAuth();

	const isSuperAdmin = session?.role === "super_admin";
	const isSystemAdmin = session?.role === "admin";
	const isOrganizer = session?.role === "organizer";
	const isSystemStaff = isSuperAdmin || isSystemAdmin;

	return {
		role: session?.role,
		isSuperAdmin,
		isSystemAdmin,
		isOrganizer,
		isSystemStaff,
		canCreateRestaurant: isSystemStaff,
	};
}
