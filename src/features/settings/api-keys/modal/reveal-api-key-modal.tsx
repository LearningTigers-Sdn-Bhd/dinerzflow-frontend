import { useForm } from "@tanstack/react-form";
import { Check, Copy, Eye, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import type { ModalContentProps } from "@/components/modal/modal-provider";
import { Button } from "@/components/ui/button";
import {
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { PasswordInput } from "@/components/ui/password-input";
import { revealApiKey } from "@/server/api/api-keys";
import type { ApiKey } from "@/server/api/api-keys/schema";

interface RevealApiKeyModalPayload {
	apiKey: ApiKey;
}

export function RevealApiKeyModal({
	payload: { apiKey },
	close,
}: ModalContentProps<RevealApiKeyModalPayload>) {
	const [revealedToken, setRevealedToken] = useState<string | null>(null);
	const [hasCopied, setHasCopied] = useState(false);

	const form = useForm({
		defaultValues: {
			password: "",
		},
		onSubmit: async ({ value }) => {
			try {
				const token = await revealApiKey(apiKey.id, value.password);
				setRevealedToken(token);
			} catch (_error) {
				toast.error("Invalid password or verification failed");
			}
		},
	});

	const copyToClipboard = () => {
		if (revealedToken) {
			navigator.clipboard.writeText(revealedToken);
			setHasCopied(true);
			setTimeout(() => setHasCopied(false), 2000);
			toast.info("Copied to clipboard");
		}
	};

	return (
		<div className="p-1">
			{!revealedToken ? (
				<form
					onSubmit={(e) => {
						e.preventDefault();
						e.stopPropagation();
						form.handleSubmit();
					}}
				>
					<DialogHeader>
						<div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-amber-100 mb-2">
							<Eye className="h-6 w-6 text-amber-600" />
						</div>
						<DialogTitle>Verify your Identity</DialogTitle>
						<DialogDescription>
							To reveal the full API key for <strong>{apiKey.name}</strong>,
							please enter your account password.
						</DialogDescription>
					</DialogHeader>
					<div className="grid gap-4 py-4">
						<form.Field name="password">
							{(field) => (
								<div className="grid gap-2">
									<Label htmlFor={field.name}>Password</Label>
									<PasswordInput
										id={field.name}
										name={field.name}
										placeholder="Enter your password"
										value={field.state.value}
										onBlur={field.handleBlur}
										onChange={(e) => field.handleChange(e.target.value)}
										autoFocus
									/>
								</div>
							)}
						</form.Field>
					</div>
					<DialogFooter>
						<Button type="button" variant="ghost" onClick={close}>
							Cancel
						</Button>
						<form.Subscribe
							selector={(state) => [
								state.canSubmit,
								state.isSubmitting,
								state.values.password,
							]}
						>
							{([canSubmit, isSubmitting, password]) => (
								<Button
									type="submit"
									disabled={!!(!canSubmit || isSubmitting || !password)}
								>
									{isSubmitting ? "Verifying..." : "Verify & Reveal"}
								</Button>
							)}
						</form.Subscribe>
					</DialogFooter>
				</form>
			) : (
				<div className="space-y-6">
					<DialogHeader>
						<div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-green-100">
							<ShieldCheck className="h-6 w-6 text-green-600" />
						</div>
						<DialogTitle className="text-center">API Key Revealed</DialogTitle>
						<DialogDescription className="text-center">
							Key revealed for <strong>{apiKey.name}</strong>.
						</DialogDescription>
					</DialogHeader>

					<div className="rounded-lg border bg-muted p-4">
						<div className="flex items-center justify-between gap-2">
							<code className="break-all font-mono text-sm font-semibold">
								{revealedToken}
							</code>
							<Button
								size="icon"
								variant="ghost"
								onClick={copyToClipboard}
								className="shrink-0"
							>
								{hasCopied ? (
									<Check className="h-4 w-4 text-green-600" />
								) : (
									<Copy className="h-4 w-4" />
								)}
							</Button>
						</div>
					</div>

					<DialogFooter>
						<Button className="w-full" onClick={close}>
							Done
						</Button>
					</DialogFooter>
				</div>
			)}
		</div>
	);
}
