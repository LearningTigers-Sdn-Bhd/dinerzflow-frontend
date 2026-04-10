import { useQuery } from "@tanstack/react-query";
import { formatDistanceToNow } from "date-fns";
import { Globe, LogOut, Monitor, ShieldCheck, Smartphone } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Heading } from "@/components/ui/heading";
import { cn } from "@/lib/utils";
import {
	useRevokeSessionMutation,
	userSessionsQueryOptions,
} from "@/server/api/user-sessions/query";

function DeviceIcon({ userAgent }: { userAgent: string }) {
	const ua = userAgent.toLowerCase();
	if (ua.includes("mobi") || ua.includes("android") || ua.includes("iphone")) {
		return <Smartphone className="size-5" />;
	}
	if (
		ua.includes("electron") ||
		ua.includes("macintosh") ||
		ua.includes("windows")
	) {
		return <Monitor className="size-5" />;
	}
	return <Globe className="size-5" />;
}

function parseUserAgent(userAgent: string) {
	if (userAgent.includes("Chrome")) return "Chrome";
	if (userAgent.includes("Firefox")) return "Firefox";
	if (userAgent.includes("Safari") && !userAgent.includes("Chrome"))
		return "Safari";
	if (userAgent.includes("Edge")) return "Edge";
	return "Unknown Browser";
}

export default function UserSessionsFeature() {
	const { data } = useQuery(userSessionsQueryOptions);
	const revokeMutation = useRevokeSessionMutation();

	const handleRevoke = async (id: number) => {
		toast.promise(revokeMutation.mutateAsync(id), {
			loading: "Revoking session...",
			success: "Session revoked.",
			error: "Failed to revoke session.",
		});
	};

	return (
		<div className="space-y-8">
			<Heading
				title="Browser Sessions"
				description="Manage your active sessions and logout from other devices."
				icon={ShieldCheck}
			/>

			<div className="grid gap-4">
				{data?.data.map((session) => (
					<div
						key={session.id}
						className={cn(
							"group relative flex flex-col gap-4 rounded-lg border p-4 transition-all sm:flex-row sm:items-center sm:justify-between md:p-6",
							session.is_current
								? "border-primary/20 bg-primary/5"
								: "border-border bg-card hover:border-primary/20 hover:bg-primary/5",
						)}
					>
						<div className="flex items-center gap-4">
							<div
								className={cn(
									"flex size-12 items-center justify-center rounded-lg border transition-colors",
									session.is_current
										? "border-primary/20 bg-background text-primary shadow-xs"
										: "border-border bg-muted text-muted-foreground group-hover:border-primary/20 group-hover:bg-background group-hover:text-primary",
								)}
							>
								<DeviceIcon userAgent={session.user_agent} />
							</div>
							<div className="grid gap-1">
								<h4 className="font-medium text-foreground tracking-tight">
									{parseUserAgent(session.user_agent)} on {session.ip_address}
								</h4>
								<p className="text-muted-foreground text-sm">
									Last active{" "}
									{formatDistanceToNow(new Date(session.last_active_at))} ago
								</p>
							</div>
						</div>

						<div className="flex items-center gap-2">
							{session.is_current ? (
								<Badge
									variant="outline"
									className="border-primary/20 bg-primary/10 font-normal text-primary"
								>
									Current Session
								</Badge>
							) : (
								<Button
									variant="ghost"
									size="sm"
									className="h-9 px-3 text-destructive hover:bg-destructive/10 hover:text-destructive"
									onClick={() => handleRevoke(session.id)}
									disabled={revokeMutation.isPending}
								>
									<LogOut className="mr-2 size-4" />
									Revoke
								</Button>
							)}
						</div>
					</div>
				))}
			</div>
		</div>
	);
}
