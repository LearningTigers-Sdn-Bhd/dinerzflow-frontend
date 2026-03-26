import { useForm } from "@tanstack/react-form";
import { Check, Copy, Key, ShieldCheck } from "lucide-react";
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createApiKey } from "@/server/api/api-keys";
import type { ApiKey } from "@/server/api/api-keys/schema";

interface CreateApiKeyModalPayload {
	onSuccess?: (key: ApiKey) => void;
}

export function CreateApiKeyModal({
	payload,
	close,
}: ModalContentProps<CreateApiKeyModalPayload>) {
	const [createdKey, setCreatedKey] = useState<ApiKey | null>(null);
	const [hasCopied, setHasCopied] = useState(false);

	const form = useForm({
		defaultValues: {
			name: "",
		},
		onSubmit: async ({ value }) => {
			try {
				const key = await createApiKey({ name: value.name });
				setCreatedKey(key);
				payload.onSuccess?.(key);
				toast.success("API Key created successfully");
			} catch (_error) {
				toast.error("Failed to create API Key");
			}
		},
	});

	const copyToClipboard = () => {
		if (createdKey?.token) {
			navigator.clipboard.writeText(createdKey.token);
			setHasCopied(true);
			setTimeout(() => setHasCopied(false), 2000);
			toast.info("Copied to clipboard");
		}
	};

	return (
		<div className="p-1">
			{!createdKey ? (
				<form
					onSubmit={(e) => {
						e.preventDefault();
						e.stopPropagation();
						form.handleSubmit();
					}}
				>
					<DialogHeader>
						<DialogTitle>Create API Key</DialogTitle>
						<DialogDescription>
							Give your key a name to identify it later.
						</DialogDescription>
					</DialogHeader>
					<div className="grid gap-4 py-4">
						<form.Field name="name">
							{(field) => (
								<div className="grid gap-2">
									<Label htmlFor={field.name}>Key Name</Label>
									<Input
										id={field.name}
										name={field.name}
										placeholder="e.g. n8n integration"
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
								state.values.name,
							]}
						>
							{([canSubmit, isSubmitting, name]) => (
								<Button
									type="submit"
									disabled={!!(!canSubmit || isSubmitting || !name)}
								>
									{isSubmitting ? "Creating..." : "Create Key"}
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
						<DialogTitle className="text-center">API Key Created</DialogTitle>
						<DialogDescription className="text-center">
							Please copy your API key now. For your security, we won't show it
							again unless you verify your password.
						</DialogDescription>
					</DialogHeader>

					<div className="rounded-lg border bg-muted p-4">
						<div className="flex items-center justify-between gap-2">
							<code className="break-all font-mono text-sm font-semibold">
								{createdKey.token}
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

					<div className="rounded-md bg-amber-50 p-3 text-sm text-amber-700">
						<p className="flex items-center gap-2 font-medium">
							<Key className="h-4 w-4" />
							Important
						</p>
						<p className="mt-1">
							If you lose this key, you can reveal it later by confirming your
							account password.
						</p>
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
