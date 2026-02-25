import { User } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { Heading } from "@/components/ui/heading";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useSessionQuery } from "@/server/api/auth/query";

export default function ProfileFeature() {
	const { data: user } = useSessionQuery();

	return (
		<div className="space-y-8">
			<Heading
				title="Profile"
				description="Update your personal information and contact details."
				icon={User}
			/>

			<Card className="rounded-lg border-border bg-card">
				<CardHeader className="pb-4">
					<CardTitle className="text-lg">Personal Information</CardTitle>
					<CardDescription className="text-sm">
						These details will be used across the platform.
					</CardDescription>
				</CardHeader>
				<CardContent className="space-y-6 pt-0 pb-8">
					<div className="grid gap-2">
						<Label htmlFor="name" className="text-sm">
							Full Name
						</Label>
						<Input
							id="name"
							defaultValue={user?.name}
							placeholder="Your name"
							className="rounded-lg"
						/>
					</div>
					<div className="grid gap-2">
						<Label htmlFor="email" className="text-sm">
							Email Address
						</Label>
						<Input
							id="email"
							type="email"
							defaultValue={user?.email}
							disabled
							className="rounded-lg bg-muted/50"
						/>
						<p className="text-[0.8rem] text-muted-foreground">
							Email cannot be changed currently.
						</p>
					</div>
					<div className="flex justify-end pt-4">
						<Button disabled className="rounded-lg">
							Save Changes
						</Button>
					</div>
				</CardContent>
			</Card>
		</div>
	);
}
