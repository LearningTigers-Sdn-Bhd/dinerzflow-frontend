import { type Consumer, createConsumer } from "@rails/actioncable";
import { env } from "@/server/lib/env";

let consumer: Consumer | null = null;

export function getActionCableConsumer() {
	if (consumer) {
		return consumer;
	}

	consumer = createConsumer(
		`${env.PUBLIC_API_BASE_URL.replace(/^http/, "ws")}/cable`,
	);

	return consumer;
}
