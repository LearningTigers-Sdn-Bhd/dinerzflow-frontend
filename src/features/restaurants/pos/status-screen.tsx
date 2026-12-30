import { useSuspenseQuery } from "@tanstack/react-query";
import { Volume2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { posKitchenQueryOptions } from "@/server/api/pos";
import { pickupOrders } from "./pickup-orders";
import { ScreenHeader } from "./screen-header";
import { useChime } from "./use-chime";
import { usePosLive } from "./use-pos-live";

const FLASH_MS = 10_000;

/** The TV that tells customers when to collect. It follows the Ready and Served buttons in the kitchen. */
export function StatusScreen({
	publicId,
	name,
}: {
	publicId: string;
	name: string;
}) {
	usePosLive(publicId);
	const { data: lines } = useSuspenseQuery(posKitchenQueryOptions(publicId));
	const { preparing, ready } = pickupOrders(lines);
	const chime = useChime();
	const announced = useRef(ready);
	const [flashing, setFlashing] = useState<number[]>([]);

	useEffect(() => {
		const fresh = ready.filter((number) => !announced.current.includes(number));
		announced.current = ready;
		if (fresh.length === 0) return;
		chime.play();
		setFlashing((current) => [...current, ...fresh]);
		setTimeout(
			() =>
				setFlashing((current) =>
					current.filter((number) => !fresh.includes(number)),
				),
			FLASH_MS,
		);
	}, [ready, chime.play]);

	return (
		<main className="flex h-dvh flex-col bg-background">
			<ScreenHeader name={name}>
				{!chime.isOn && (
					// The click itself turns the sound on.
					<Button variant="outline" className="h-11">
						<Volume2 /> Turn on sound
					</Button>
				)}
			</ScreenHeader>
			<div className="grid min-h-0 flex-1 grid-cols-2">
				<Numbers title="Preparing" numbers={preparing} />
				<Numbers
					title="Ready to collect"
					numbers={ready}
					flashing={flashing}
					isReady
				/>
			</div>
		</main>
	);
}

function Numbers({
	title,
	numbers,
	flashing = [],
	isReady,
}: {
	title: string;
	numbers: number[];
	flashing?: number[];
	isReady?: boolean;
}) {
	return (
		<section
			aria-live="polite"
			className={`flex min-h-0 flex-col gap-6 overflow-hidden p-6 lg:p-10 ${isReady ? "bg-success/15" : ""}`}
		>
			<h1 className="font-semibold text-3xl lg:text-5xl">{title}</h1>
			<ul className="flex flex-wrap content-start gap-x-4 gap-y-4 font-bold text-6xl tabular-nums lg:text-8xl">
				{numbers.map((number) => (
					<li
						key={number}
						className={cn(
							"rounded-2xl px-4 py-2",
							!isReady && "text-muted-foreground",
							flashing.includes(number) &&
								"bg-success motion-safe:animate-pulse",
						)}
					>
						{number}
					</li>
				))}
			</ul>
		</section>
	);
}
