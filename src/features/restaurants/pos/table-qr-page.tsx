import { useQuery, useSuspenseQuery } from "@tanstack/react-query";
import { useRef } from "react";
import { ConfirmModal } from "@/components/modal/confirm-modal";
import { Button } from "@/components/ui/button";
import { useModal } from "@/hooks/use-modal";
import { generateQRCode } from "@/lib/qr-code-utils";
import {
	posTableQrCodesQueryOptions,
	useReplacePosTableQrCode,
} from "@/server/api/pos";
import type { PosTableQrCode } from "@/server/api/pos/schema";
import type { Restaurant } from "@/server/api/restaurants/schema";
import { printHtml } from "./receipt";
import { TableSetup } from "./table-setup";

const PRINT_CSS =
	"@page{margin:10mm}body{font-family:sans-serif;display:grid;grid-template-columns:repeat(3,1fr);gap:8mm;margin:0}figure{margin:0;border:1px dashed #999;padding:5mm;text-align:center;break-inside:avoid}img{width:100%}b{display:block;font-size:18px}";

const guestUrl = (token: string) => `${window.location.origin}/t/${token}`;

function QrCard({
	code,
	onReplace,
}: {
	code: PosTableQrCode;
	onReplace: () => void;
}) {
	const { data: image } = useQuery({
		queryKey: ["pos-table-qr", code.token],
		queryFn: () => generateQRCode(guestUrl(code.token), 480),
		staleTime: Number.POSITIVE_INFINITY,
	});

	return (
		<div className="grid gap-2 rounded-xl border bg-card p-4">
			<figure
				data-print
				className="grid justify-items-center gap-1 text-center"
			>
				{image && (
					<img
						src={image}
						alt={`QR code for table ${code.table_number}`}
						className="w-full max-w-40 rounded"
					/>
				)}
				<b>Table {code.table_number}</b>
				<span className="text-sm">Scan to order</span>
			</figure>
			<div className="flex justify-center gap-2">
				<Button
					size="sm"
					variant="outline"
					onClick={() => window.open(guestUrl(code.token), "_blank")}
				>
					Open
				</Button>
				<Button size="sm" variant="ghost" onClick={onReplace}>
					Replace
				</Button>
			</div>
		</div>
	);
}

export function TableQrPage({ restaurant }: { restaurant: Restaurant }) {
	const { open } = useModal();
	const ref = useRef<HTMLDivElement>(null);
	const { data: codes } = useSuspenseQuery(
		posTableQrCodesQueryOptions(restaurant.id),
	);
	const replace = useReplacePosTableQrCode(restaurant.id);
	const isOn =
		restaurant.features?.find((f) => f.feature === "native_pos")?.config
			?.qr_ordering ?? false;

	const print = () => {
		const figures = ref.current?.querySelectorAll("[data-print]") ?? [];
		printHtml([...figures].map((node) => node.outerHTML).join(""), PRINT_CSS);
	};

	return (
		<div className="grid gap-6">
			<TableSetup publicId={restaurant.id} />
			{!isOn && (
				<p className="rounded-lg border border-warning/40 bg-warning/20 p-3 text-sm">
					QR ordering is off, so these codes do not work yet. Switch it on in
					the restaurant settings, under DinerzFlow POS.
				</p>
			)}
			<p className="text-muted-foreground text-sm">
				Guests can order after staff open their table: tap the table on the
				till. This stops people who only have a photo of the code.
			</p>
			{codes.length === 0 ? (
				<p className="py-12 text-center text-muted-foreground">
					Add a section, then its tables.
				</p>
			) : (
				<>
					<Button className="justify-self-end" onClick={print}>
						Print all
					</Button>
					<div
						ref={ref}
						className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4"
					>
						{codes.map((code) => (
							<QrCard
								key={code.id}
								code={code}
								onReplace={() =>
									open({
										title: `Replace the code of table ${code.table_number}?`,
										description:
											"The printed code stops working at once. Print the new one.",
										size: "sm",
										Content: ConfirmModal,
										payload: {
											variant: "destructive",
											confirmLabel: "Replace",
											onConfirm: () => replace.mutate(code.id),
										},
									})
								}
							/>
						))}
					</div>
				</>
			)}
		</div>
	);
}
