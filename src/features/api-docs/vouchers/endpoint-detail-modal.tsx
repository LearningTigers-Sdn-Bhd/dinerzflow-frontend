import { useSuspenseQuery } from "@tanstack/react-query";
import {
	ArrowLeft,
	Code,
	KeyRound,
	ListFilter,
	Play,
	Server,
} from "lucide-react";
import { Suspense, useMemo, useState } from "react";
import { toast } from "sonner";
import { AuthorizationField } from "@/components/endpoints/core/authorization-field";
import { EndpointsField } from "@/components/endpoints/core/endpoints-field";
import { FieldList } from "@/components/endpoints/core/field-list";
import { ParametersTable } from "@/components/endpoints/core/parameters-table";
import { TerminalBlock } from "@/components/endpoints/core/terminal-block";
import type { ModalContentProps } from "@/components/modal/modal-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DialogFooter } from "@/components/ui/dialog";
import { Spinner } from "@/components/ui/spinner";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
	publicVoucherEndpointDetailOptions,
	voucherEndpointDetailOptions,
} from "@/server/api/api-docs/vouchers";
import type { VoucherEndpoint } from "@/server/api/api-docs/vouchers/schema";

interface VoucherEndpointDetailPayload {
	restaurantId: string;
	slug: string;
	isPublic?: boolean;
}

export function VoucherEndpointDetailModal({
	payload: { restaurantId, slug, isPublic },
	close,
}: ModalContentProps<VoucherEndpointDetailPayload>) {
	return (
		<Suspense
			fallback={
				<div className="flex h-[400px] items-center justify-center">
					<Spinner className="size-8" />
				</div>
			}
		>
			<VoucherEndpointDetailModalSwitch
				restaurantId={restaurantId}
				slug={slug}
				isPublic={isPublic}
				close={close}
			/>
		</Suspense>
	);
}

function VoucherEndpointDetailModalSwitch({
	restaurantId,
	slug,
	isPublic,
	close,
}: VoucherEndpointDetailPayload & { close: () => void }) {
	if (isPublic) {
		return (
			<PublicVoucherEndpointDetailModalContent
				restaurantId={restaurantId}
				slug={slug}
				close={close}
			/>
		);
	}

	return (
		<AuthenticatedVoucherEndpointDetailModalContent
			restaurantId={restaurantId}
			slug={slug}
			close={close}
		/>
	);
}

function PublicVoucherEndpointDetailModalContent({
	restaurantId,
	slug,
	close,
}: {
	restaurantId: string;
	slug: string;
	close: () => void;
}) {
	const { data: endpoint } = useSuspenseQuery(
		publicVoucherEndpointDetailOptions(restaurantId, slug),
	);

	return (
		<VoucherEndpointDetailModalContent
			endpoint={endpoint}
			restaurantId={restaurantId}
			isPublic={true}
			close={close}
		/>
	);
}

function AuthenticatedVoucherEndpointDetailModalContent({
	restaurantId,
	slug,
	close,
}: {
	restaurantId: string;
	slug: string;
	close: () => void;
}) {
	const { data: endpoint } = useSuspenseQuery(
		voucherEndpointDetailOptions(restaurantId, slug),
	);

	return (
		<VoucherEndpointDetailModalContent
			endpoint={endpoint}
			restaurantId={restaurantId}
			isPublic={false}
			close={close}
		/>
	);
}

function VoucherEndpointDetailModalContent({
	endpoint,
	restaurantId,
	isPublic,
	close,
}: {
	endpoint: VoucherEndpoint;
	restaurantId: string;
	isPublic: boolean;
	close: () => void;
}) {
	const [activeOptionalFields, setActiveOptionalFields] = useState<string[]>(
		[],
	);
	const [copied, setCopied] = useState<string | null>(null);
	const [activeScenario, setActiveScenario] = useState(
		endpoint.response_scenarios[0].label,
	);

	const toggleOptionalField = (field: string) => {
		setActiveOptionalFields((prev) =>
			prev.includes(field) ? prev.filter((f) => f !== field) : [...prev, field],
		);
	};

	const copyToClipboard = (text: string, id: string) => {
		navigator.clipboard.writeText(text);
		setCopied(id);
		toast.success("Copied to clipboard");
		setTimeout(() => setCopied(null), 2000);
	};

	const {
		payload_example,
		optional_fields,
		method,
		full_url,
		response_scenarios,
	} = endpoint;

	const processedPayload = useMemo(() => {
		if (!payload_example) return {};

		const payload = JSON.parse(JSON.stringify(payload_example));

		if (optional_fields) {
			for (const field of optional_fields) {
				if (!activeOptionalFields.includes(field)) {
					if (field.includes(".")) {
						const [parent, child] = field.split(".");
						if (payload[parent] && typeof payload[parent] === "object") {
							delete payload[parent][child];
							if (Object.keys(payload[parent]).length === 0) {
								delete payload[parent];
							}
						}
					} else {
						delete payload[field];
					}
				}
			}
		}

		return payload;
	}, [payload_example, optional_fields, activeOptionalFields]);

	const jsonContent = JSON.stringify(processedPayload, null, 2);

	const curlCommand = useMemo(() => {
		const body = JSON.stringify(processedPayload, null, 2);
		if (method === "GET") {
			return `curl -X GET "${full_url}" \\
  -H "Content-Type: application/json" \\
  -H "Authorization: Bearer YOUR_JWT_TOKEN"`;
		}
		return `curl -X ${method || "POST"} "${full_url}" \\
  -H "Content-Type: application/json" \\
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \\
  -d '${body}'`;
	}, [method, full_url, processedPayload]);

	return (
		<div className="flex h-full flex-col overflow-hidden bg-background">
			<div className="flex-1 overflow-y-auto p-6 md:p-10">
				<div className="mx-auto max-w-5xl space-y-12 pb-10">
					{/* Header */}
					<div className="space-y-4">
						<Button
							type="button"
							variant="ghost"
							size="sm"
							className="-ml-2 gap-2 text-muted-foreground hover:text-foreground"
							onClick={close}
						>
							<ArrowLeft className="h-4 w-4" />
							Back to Endpoints
						</Button>
						<div className="space-y-2">
							<div className="flex items-center gap-3">
								<Badge
									variant="outline"
									className="border-primary px-3 py-0.5 font-bold text-primary"
								>
									{endpoint.method}
								</Badge>
								<h2 className="font-bold text-3xl text-foreground tracking-tight">
									{endpoint.name}
								</h2>
							</div>
							<p className="max-w-3xl text-base text-muted-foreground leading-relaxed">
								{endpoint.description}
							</p>
						</div>

						<div className="w-full">
							<EndpointsField
								url={endpoint.full_url}
								restaurantId={restaurantId}
							/>
						</div>
					</div>

					{/* Endpoint Parameters */}
					{(endpoint.path_params?.length || endpoint.query_params?.length) && (
						<div className="space-y-6">
							<div className="flex items-center gap-4">
								<h3 className="flex items-center gap-2 font-bold text-muted-foreground text-sm uppercase tracking-widest">
									<ListFilter className="h-4 w-4" />
									Endpoint Parameters
								</h3>
								<div className="h-px flex-1 bg-border/60" />
							</div>
							<ParametersTable
								pathParams={endpoint.path_params}
								queryParams={endpoint.query_params}
							/>
						</div>
					)}

					{/* Authorization */}
					<div className="space-y-6">
						<div className="flex items-center gap-4">
							<h3 className="flex items-center gap-2 font-bold text-muted-foreground text-sm uppercase tracking-widest">
								<KeyRound className="h-4 w-4" />
								Authorization
							</h3>
							<div className="h-px flex-1 bg-border/60" />
						</div>
						<AuthorizationField showApiKeyInfo={!isPublic} />
					</div>

					{/* Request Playground */}
					<div className="space-y-12">
						<div className="flex items-center gap-4">
							<h3 className="flex items-center gap-2 font-bold text-muted-foreground text-sm uppercase tracking-widest">
								<Play className="h-4 w-4" />
								Request Playground
							</h3>
							<div className="h-px flex-1 bg-border/60" />
						</div>

						<div className="grid grid-cols-1 gap-8 lg:min-h-[320px] lg:grid-cols-2">
							<TerminalBlock
								variant="json"
								title="Sample Preview"
								icon={Code}
								content={
									payload_example ? jsonContent : "// No request body required"
								}
								onCopy={() => copyToClipboard(jsonContent, "json")}
								isCopied={copied === "json"}
								description="Live generated request body"
								badge={
									payload_example
										? {
												text: `${Object.keys(processedPayload).length} Active Fields`,
											}
										: undefined
								}
							/>

							<TerminalBlock
								variant="curl"
								title="cURL COMMAND"
								icon={Play}
								content={curlCommand}
								onCopy={() => copyToClipboard(curlCommand, "curl")}
								isCopied={copied === "curl"}
								description="Ready-to-use terminal command"
							/>
						</div>

						{payload_example && (
							<div className="grid grid-cols-1 gap-12 lg:grid-cols-2">
								<FieldList
									payloadExample={payload_example}
									optionalFields={optional_fields || []}
									activeOptionalFields={activeOptionalFields}
									onToggle={toggleOptionalField}
									onSelectAll={() =>
										setActiveOptionalFields(optional_fields || [])
									}
									onUnselectAll={() => setActiveOptionalFields([])}
								/>
							</div>
						)}
					</div>

					{/* Expected Response */}
					<div className="space-y-6">
						<div className="flex items-center gap-4">
							<h3 className="flex items-center gap-2 font-bold text-muted-foreground text-sm uppercase tracking-widest">
								<Server className="h-4 w-4" />
								Expected Response
							</h3>
							<div className="h-px flex-1 bg-border/60" />
						</div>

						<Tabs
							value={activeScenario}
							onValueChange={setActiveScenario}
							className="w-full"
						>
							<TabsList>
								{response_scenarios.map((scenario) => (
									<TabsTrigger key={scenario.label} value={scenario.label}>
										{scenario.label}
									</TabsTrigger>
								))}
							</TabsList>
							{response_scenarios.map((scenario) => (
								<TabsContent key={scenario.label} value={scenario.label}>
									<TerminalBlock
										variant="response"
										title="Response Body"
										icon={Code}
										content={JSON.stringify(scenario.body, null, 2)}
										onCopy={() =>
											copyToClipboard(
												JSON.stringify(scenario.body, null, 2),
												scenario.label,
											)
										}
										isCopied={copied === scenario.label}
										description={`Example response for: ${scenario.label}`}
										responseType={
											/^(success|created|valid)\b/i.test(scenario.label)
												? "success"
												: "error"
										}
									/>
								</TabsContent>
							))}
						</Tabs>
					</div>
				</div>
			</div>

			<DialogFooter className="flex shrink-0 items-center justify-between border-t bg-muted/30 p-4">
				<p className="hidden font-medium text-muted-foreground text-xs italic opacity-70 md:block">
					Use the JWT token from your active session or a valid API key.
				</p>
				<div className="flex w-full items-center justify-end gap-3 md:w-auto">
					<Button type="button" variant="outline" onClick={close}>
						Close Details
					</Button>
				</div>
			</DialogFooter>
		</div>
	);
}
