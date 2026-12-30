import { useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { forgetShops } from "@/features/restaurants/pos/offline";
import { useLogoutMutation } from "@/server/api/auth/query";

export function useLogout() {
	const navigate = useNavigate();
	const logoutMutation = useLogoutMutation();

	const logout = async () => {
		try {
			await logoutMutation.mutateAsync();
			forgetShops();
			toast.success("Logged out successfully");
			navigate({ to: "/sign-in", replace: true });
		} catch (_error) {
			toast.error("Failed to log out. Please try again.");
		}
	};

	return {
		logout,
		isPending: logoutMutation.isPending,
	};
}
