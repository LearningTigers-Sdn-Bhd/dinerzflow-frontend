import { useSuspenseQuery } from "@tanstack/react-query";
import { Code, KeyRound, ListFilter, Play, Server } from "lucide-react";
import { Suspense, useMemo, useState } from "react";
import { toast } from "sonner";
import { AuthorizationField } from "@/components/endpoints/core/authorization-field";
import { EndpointsField } from "@/components/endpoints/core/endpoints-field";
import { FieldList } from "@/components/endpoints/core/field-list";
import {
	LiveContext,
	type LiveContextItem,
} from "@/components/endpoints/core/live-context";
import { ParametersTable } from "@/components/endpoints/core/parameters-table";
import { TerminalBlock } from "@/components/endpoints/core/terminal-block";
import type { ModalContentProps } from "@/components/modal/modal-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DialogFooter } from "@/components/ui/dialog";
import { Spinner } from "@/components/ui/spinner";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { inboundEndpointDetailOptions } from "@/server/api/inbound-endpoints";
import { restaurantQueryOptions } from "@/server/api/restaurants";

const EMPTY_LIVE_DATA: LiveContextItem[] = [];

interface EndpointDetailPayload {
	restaurantId: string;
	slug: string;
}

export function EndpointDetailModal({
	payload: { restaurantId, slug },
	close,
}: ModalContentProps<EndpointDetailPayload>) {
	return (
		<Suspense
			fallback={
				<div className="flex h-[400px] items-center justify-center">
					<Spinner className="size-8" />
				</div>
			}
		>
			<EndpointDetailModalContent
				restaurantId={restaurantId}
				slug={slug}
				close={close}
			/>
		</Suspense>
	);
}

function EndpointDetailModalContent({
	restaurantId,
	slug,
	close,
}: EndpointDetailPayload & { close: () => void }) {
	const { data: endpoint } = useSuspenseQuery(
		inboundEndpointDetailOptions(restaurantId, slug),
	);
	const { data: restaurantResponse } = useSuspenseQuery(
		restaurantQueryOptions(restaurantId),
	);
	const restaurant = restaurantResponse.data;

	const [activeOptionalFields, setActiveOptionalFields] = useState<string[]>(
		[],
	);
	const [selectedItems, setSelectedItems] = useState<LiveContextItem[]>([]);
	const [copied, setCopied] = useState<string | null>(null);

	const [activeScenario, setActiveScenario] = useState(
		endpoint.response_scenarios[0].label,
	);

	const toggleOptionalField = (field: string) => {
		setActiveOptionalFields((prev) =>
			prev.includes(field) ? prev.filter((f) => f !== field) : [...prev, field],
		);
	};

	const handleSelect = (item: LiveContextItem) => {
		if (endpoint.selection_mode === "multi") {
			setSelectedItems((prev) => {
				const isSelected = prev.find((p) => p.public_id === item.public_id);
				if (isSelected) {
					return prev.filter((p) => p.public_id !== item.public_id);
				}
				return [...prev, item];
			});
		} else {
			setSelectedItems([item]);
		}
	};

	const copyToClipboard = (text: string, id: string) => {
		navigator.clipboard.writeText(text);
		setCopied(id);
		toast.success("Copied to clipboard");
		setTimeout(() => setCopied(null), 2000);
	};

	const {
		payload_example,
		selection_mode,
		optional_fields,
		category,
		method,
		full_url,
		path_params,
		query_params,
		response_scenarios,
	} = endpoint;

	const customLabelContext = useMemo(() => {
		if (endpoint.context?.custom_labels?.length) {
			return endpoint.context.custom_labels;
		}

		return (restaurant.custom_labels ?? []).map((label) => ({
			public_id: label.payload,
			name: label.label,
			description: label.payload,
		}));
	}, [endpoint.context?.custom_labels, restaurant.custom_labels]);

	const processedPayload = useMemo(() => {
		if (!payload_example) return {} as Record<string, unknown>;

		const payload = JSON.parse(JSON.stringify(payload_example));

		if (payload.restaurant_public_id) {
			payload.restaurant_public_id = restaurantId;
		}

		if (slug === "onboarding-register" && payload.labels !== undefined) {
			const labelEntries = selectedItems.map((label) => [label.public_id, "string"]);

			if (labelEntries.length > 0) {
				payload.labels = Object.fromEntries(labelEntries);
			} else {
				delete payload.labels;
			}
		}

		if (selectedItems.length > 0) {
			const isMulti = selection_mode === "multi";

			if (isMulti) {
				if (
					payload.voucher_codes !== undefined ||
					payload.voucher_ids !== undefined
				) {
					const codes: string[] = [];
					const ids: string[] = [];
					for (const i of selectedItems) {
						if (i.code) codes.push(i.code);
						ids.push(i.public_id);
					}
					if (payload.voucher_codes !== undefined)
						payload.voucher_codes = codes;
					if (payload.voucher_ids !== undefined) payload.voucher_ids = ids;
				}
			} else {
				const first = selectedItems[0];
				if (payload.voucher_code !== undefined) {
					payload.voucher_code = first.code || payload.voucher_code;
				}
				if (payload.voucher_id !== undefined) {
					payload.voucher_id = first.public_id || payload.voucher_id;
				}
				if (payload.id !== undefined && category === "reservations") {
					payload.id = first.public_id || payload.id;
				}
			}
		}

		// Remove optional fields that are NOT active
		if (optional_fields) {
			for (const field of optional_fields) {
				if (!activeOptionalFields.includes(field)) {
					if (field.includes(".")) {
						const [parent, child] = field.split(".");
						if (payload[parent] && typeof payload[parent] === "object") {
							delete payload[parent][child];
							// Clean up empty parent objects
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
	}, [
		payload_example,
		selection_mode,
		optional_fields,
		category,
		restaurantId,
		slug,
		customLabelContext,
		selectedItems,
		activeOptionalFields,
	]);

	const jsonContent = JSON.stringify(processedPayload, null, 2);

	const curlCommand = useMemo(() => {
		const lines = [
			`curl -X ${method || "POST"} "${full_url}"`,
			'  -H "Authorization: Bearer YOUR_API_KEY"',
		];

		if (payload_example) {
			const body = JSON.stringify(processedPayload, null, 2);
			lines.push('  -H "Content-Type: application/json"', `  -d '${body}'`);
		}

		return `${lines.join(" \\\n")}`;
	}, [method, full_url, processedPayload, payload_example]);

	const liveData =
		slug === "onboarding-register"
			? customLabelContext
			: (endpoint.context?.active_vouchers ?? EMPTY_LIVE_DATA);

	response_scenarios.find((s) => s.label === activeScenario);

	return (
		<div className="flex h-full flex-col overflow-hidden bg-background">
			<div className="flex-1 overflow-y-auto p-6 md:p-10">
				<div className="mx-auto max-w-5xl space-y-12 pb-10">
					{/* 1. Header (Name & Description) */}
					<div className="space-y-4">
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

					{(path_params?.length || query_params?.length) && (
						<div className="space-y-6">
							<div className="flex items-center gap-4">
								<h3 className="flex items-center gap-2 font-bold text-muted-foreground text-sm uppercase tracking-widest">
									<ListFilter className="h-4 w-4" />
									Endpoint Parameters
								</h3>
								<div className="h-px flex-1 bg-border/60" />
							</div>
							<ParametersTable
								pathParams={path_params}
								queryParams={query_params}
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
						<AuthorizationField />
					</div>

					{/* 2. Playground Section */}
					<div className="space-y-12">
						<div className="flex items-center gap-4">
							<h3 className="flex items-center gap-2 font-bold text-muted-foreground text-sm uppercase tracking-widest">
								<Play className="h-4 w-4" />
								Request Playground
							</h3>
							<div className="h-px flex-1 bg-border/60" />
						</div>

						{/* Top Row: The Artifacts */}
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

						{/* Bottom Row: The Controls */}
						<div className="grid grid-cols-1 gap-12 lg:grid-cols-2">
							{payload_example && (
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
							)}

							<div>
								<LiveContext
									title={
										slug === "onboarding-register"
											? "Custom Labels"
											: category === "vouchers"
												? "Vouchers"
												: category === "reservations"
													? "Bookings"
												: "Data"
									}
									items={liveData}
									selectedIds={selectedItems.map((i) => i.public_id)}
									onSelect={handleSelect}
									mode={selection_mode}
								/>
							</div>
						</div>
					</div>

					{/* 3. Expected Response */}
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
					Inject real data identifiers into examples using the Live Context
					selector.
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
