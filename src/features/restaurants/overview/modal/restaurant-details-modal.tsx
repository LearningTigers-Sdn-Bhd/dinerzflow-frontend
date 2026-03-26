import { Globe, Hash, Info, Link2 } from "lucide-react";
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
				<h2 className="text-2xl font-bold tracking-tight text-primary">
					{restaurant.name}
				</h2>
				<p className="text-sm text-accent leading-relaxed italic">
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

				<CopyableField
					label="Webhook URL"
					value={restaurant.webhook_url || "Not configured"}
					icon={Globe}
				/>
			</div>

			<div className="bg-primary/5 p-4 rounded-xl border border-primary/10 flex items-start gap-3 mt-4">
				<Info className="h-5 w-5 text-primary shrink-0 mt-0.5" />
				<div className="space-y-1">
					<p className="text-xs font-bold text-primary uppercase tracking-wider">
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
