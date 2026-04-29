declare module "@rails/actioncable" {
	export interface SubscriptionMixin {
		connected?(): void;
		disconnected?(): void;
		rejected?(): void;
		received?(data: unknown): void;
	}

	export interface Subscription {
		unsubscribe(): void;
	}

	export interface SubscriptionConsumer {
		subscriptions: {
			create(
				params: Record<string, unknown>,
				mixin?: SubscriptionMixin,
			): Subscription;
		};
	}

	export interface Consumer extends SubscriptionConsumer {}

	export function createConsumer(url?: string): Consumer;
}
