import { useQuery } from "@tanstack/react-query";
import { Download, Loader2, Ticket } from "lucide-react";
import { toast } from "sonner";
import type { ModalContentProps } from "@/components/modal/modal-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
	Item,
	ItemActions,
	ItemContent,
	ItemDescription,
	ItemGroup,
	ItemTitle,
} from "@/components/ui/item";
import { ScrollArea } from "@/components/ui/scroll-area";
import type { Customer } from "@/server/api/customers/schema";
import { customerVouchersQueryOptions } from "@/server/api/restaurants/integration-functions";

interface VouchersModalPayload {
	restaurantId: string;
	customer: Customer;
}

export function VouchersModal({
	payload: { restaurantId, customer },
	close,
}: ModalContentProps<VouchersModalPayload>) {
	const { data, isLoading, error } = useQuery(
		customerVouchersQueryOptions(restaurantId, customer.public_id),
	);

	const handleDownload = async (
		publicId: string,
		code: string,
		e: React.MouseEvent,
	) => {
		e.stopPropagation();
		const toastId = toast.loading("Preparing voucher for download...");
		try {
			const imageUrl = `/api/image/vouchers/${publicId}`;
			const response = await fetch(imageUrl);

			if (!response.ok) throw new Error("Failed to download image");

			const blob = await response.blob();
			const url = window.URL.createObjectURL(blob);
			const a = document.createElement("a");
			a.href = url;
			a.download = `voucher-${code}.png`;
			document.body.appendChild(a);
			a.click();
			window.URL.revokeObjectURL(url);
			document.body.removeChild(a);

			toast.success("Voucher downloaded successfully!", { id: toastId });
		} catch (err) {
			console.error("Failed to download voucher image:", err);
			toast.error("Failed to download voucher.", { id: toastId });
		}
	};

	if (isLoading) {
		return (
			<div className="flex h-48 items-center justify-center">
				<Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
			</div>
		);
	}

	if (error) {
		return (
			<div className="flex h-48 flex-col items-center justify-center gap-2 text-destructive">
				<p className="font-medium text-sm">Failed to load vouchers</p>
				<Button variant="outline" size="sm" onClick={close}>
					Close
				</Button>
			</div>
		);
	}

	const vouchers = data?.vouchers ?? [];

	if (vouchers.length === 0) {
		return (
			<div className="flex h-48 flex-col items-center justify-center gap-2 text-muted-foreground">
				<Ticket className="h-8 w-8 opacity-50" />
				<p className="text-sm">No vouchers found for this customer.</p>
			</div>
		);
	}

	return (
		<ScrollArea className="max-h-[60vh] w-full py-2 pr-4">
			<ItemGroup>
				{vouchers.map((cv) => {
					let displayValue = "";
					if (cv.voucher.voucher_type === "percentage") {
						displayValue = `${cv.voucher.value}% OFF`;
					} else if (cv.voucher.voucher_type === "fixed") {
						displayValue = `RM${cv.voucher.value} OFF`;
					} else {
						displayValue = "FREE ITEMS";
					}

					return (
						<Item key={cv.public_id} className="relative overflow-hidden">
							<ItemContent>
								<ItemTitle className="flex items-center gap-2">
									{cv.voucher.name}
									<div className="flex items-center gap-1">
										<Badge
											variant="default"
											className="border-none bg-primary/10 font-mono text-[10px] text-primary hover:bg-primary/10"
										>
											{cv.code.slice(0, 4)}-{cv.code.slice(4)}
										</Badge>
										<Badge
											variant="secondary"
											className="font-mono text-[10px]"
										>
											{cv.voucher.code}
										</Badge>
									</div>
								</ItemTitle>
								<ItemDescription className="flex flex-col gap-1">
									<span className="font-medium text-foreground">
										{displayValue}
									</span>
									<span className="text-xs">
										Remaining: {cv.available_redemptions}
									</span>
								</ItemDescription>
							</ItemContent>
							<ItemActions>
								<Button
									variant="outline"
									size="sm"
									className="h-8"
									onClick={(e) =>
										handleDownload(cv.public_id, cv.voucher.code, e)
									}
								>
									<Download className="mr-2 h-4 w-4" />
									Download
								</Button>
							</ItemActions>
						</Item>
					);
				})}
			</ItemGroup>
		</ScrollArea>
	);
}
