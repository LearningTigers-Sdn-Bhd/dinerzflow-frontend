import { Hash, Info, Link2 } from "lucide-react";
import type { ModalContentProps } from "@/components/modal/modal-provider";
import { Separator } from "@/components/ui/separator";
import type { Restaurant } from "@/server/api/restaurants/schema";
import { CopyableField } from "../components/copyable-field";

export function RestaurantDetailsModal({
	payload: { restaurant },
}: ModalContentProps<{ restaurant: Restaurant }>) {
	return (
		<div className="space-y-6 py-2">
			<div className="space-y-2">
				<h2 className="font-bold text-2xl text-primary tracking-tight">
					{restaurant.name}
				</h2>
				<p className="text-accent text-sm italic leading-relaxed">
					{restaurant.description || "No description provided."}
				</p>
			</div>

			<Separator className="bg-border/60" />

			<div className="grid gap-5">
				<CopyableField label="Slug" value={restaurant.slug} icon={Link2} />

				<CopyableField
					label="Public ID"
					value={restaurant.public_id}
					icon={Hash}
				/>
			</div>

			<div className="mt-4 flex items-start gap-3 rounded-xl border border-primary/10 bg-primary/5 p-4">
				<Info className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
				<div className="space-y-1">
					<p className="font-bold text-primary text-xs uppercase tracking-wider">
						Technical Metadata
					</p>
					<p className="text-[11px] text-muted-foreground leading-normal">
						These identifiers are used for internal routing and external
						integrations like n8n. Use the copy buttons to quickly use them in
						your workflows.
					</p>
				</div>
			</div>
		</div>
	);
}
