import { Settings } from "lucide-react";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { Heading } from "@/components/ui/heading";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

export default function PreferencesFeature() {
	return (
		<div className="space-y-8">
			<Heading
				title="Preferences"
				description="Customize your experience and notification settings."
				icon={Settings}
			/>

			<Card className="rounded-lg border-border bg-card">
				<CardHeader className="pb-4">
					<CardTitle className="text-lg">Notifications</CardTitle>
					<CardDescription className="text-sm">
						Choose how you want to be notified about updates.
					</CardDescription>
				</CardHeader>
				<CardContent className="space-y-6 pt-0">
					<div className="flex items-center justify-between gap-4 rounded-lg border border-transparent px-4 py-3 transition-colors hover:border-primary/10 hover:bg-primary/5">
						<div className="space-y-1">
							<Label
								htmlFor="email-notifs"
								className="text-sm leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
							>
								Email Notifications
							</Label>
							<p className="text-muted-foreground text-sm">
								Receive daily summaries of your activity.
							</p>
						</div>
						<Switch id="email-notifs" />
					</div>
				</CardContent>
			</Card>
		</div>
	);
}
