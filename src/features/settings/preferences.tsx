import { Monitor, Moon, Settings, Sun } from "lucide-react";
import { useTheme } from "@/components/provider/theme-provider";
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
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function PreferencesFeature() {
	const { theme, setTheme } = useTheme();

	return (
		<div className="space-y-8">
			<Heading
				title="Preferences"
				description="Customize your experience and notification settings."
				icon={Settings}
			/>

			<div className="grid gap-6">
				<Card className="rounded-lg border-border bg-card">
					<CardHeader className="pb-4">
						<CardTitle className="text-lg">Appearance</CardTitle>
						<CardDescription className="text-sm">
							Customize how the application looks on your device.
						</CardDescription>
					</CardHeader>
					<CardContent className="space-y-6 pt-0">
						<div className="space-y-4">
							<Label className="font-medium text-sm">Theme</Label>
							<Tabs
								value={theme}
								onValueChange={(value) =>
									setTheme(value as "light" | "dark" | "system")
								}
								className="w-full sm:w-auto"
							>
								<TabsList className="grid w-full grid-cols-3 sm:w-[400px]">
									<TabsTrigger
										value="light"
										className="flex items-center gap-2"
									>
										<Sun className="h-4 w-4" />
										<span>Light</span>
									</TabsTrigger>
									<TabsTrigger value="dark" className="flex items-center gap-2">
										<Moon className="h-4 w-4" />
										<span>Dark</span>
									</TabsTrigger>
									<TabsTrigger
										value="system"
										className="flex items-center gap-2"
									>
										<Monitor className="h-4 w-4" />
										<span>System</span>
									</TabsTrigger>
								</TabsList>
							</Tabs>
						</div>
					</CardContent>
				</Card>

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
		</div>
	);
}
