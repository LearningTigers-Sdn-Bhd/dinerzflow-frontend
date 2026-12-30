// Money arrives as a decimal string and is only turned into a number for display.
export type Money = string;

export type PosModifierGroup = {
	name: string;
	min: number;
	max: number;
	options: { name: string; price: Money | number }[];
};

/** Languages of the QR menu besides the name itself. */
export type PosLanguage = "ms" | "zh";
export type PosTranslations = Partial<Record<PosLanguage, string>>;

export type PosItem = {
	id: number;
	name: string;
	translations: PosTranslations;
	price: Money;
	/** What it costs right now, with a promotion if one is on. */
	current_price: Money;
	is_available: boolean;
	pos_category_id: number;
	modifier_groups: PosModifierGroup[];
	image_url: string | null;
	recipe: PosRecipeLine[];
};

/** Without a group and option, the ingredient is in every portion. */
export type PosRecipeLine = {
	ingredient_id: number;
	quantity: string;
	group: string | null;
	option: string | null;
};

export type PosCategory = {
	id: number;
	name: string;
	position: number;
	/** Where the dishes are made, such as Bar. */
	station: string | null;
	/** When diners can order these dishes by QR code. Null means always. */
	starts_at: string | null;
	ends_at: string | null;
	translations: PosTranslations;
	items: PosItem[];
};

export type PosItemInput = Omit<PosItem, "id" | "image_url" | "current_price">;

export type PosCategoryInput = Pick<PosCategory, "name" | "translations"> &
	Record<"station" | "starts_at" | "ends_at", string>;

export type PosPromotionInput = {
	name: string;
	percent_off: string;
	enabled: boolean;
	/** Null means the whole menu. */
	pos_category_id: number | null;
	/** 0 is Sunday. */
	days: number[];
	starts_at: string | null;
	ends_at: string | null;
	valid_from: string | null;
	valid_until: string | null;
};

export type PosPromotion = PosPromotionInput & {
	id: number;
	is_on_now: boolean;
};

export type PosLineStatus = "draft" | "sent" | "ready" | "served" | "voided";

export type PosModifier = { group: string; option: string };

export type PosOrderLine = {
	id: number;
	name: string;
	unit_price: Money;
	quantity: number;
	modifiers: (PosModifier & { price: Money | number })[];
	note: string | null;
	status: PosLineStatus;
	void_reason: string | null;
	total: Money;
	from_guest: boolean;
	promotion: string | null;
};

/** Money that staff say they received. */
export const MANUAL_PAYMENT_METHODS = {
	cash: "Cash",
	card: "Card",
	ewallet: "E-wallet",
	duitnow_qr: "DuitNow QR",
} as const;

export const PAYMENT_METHODS = {
	...MANUAL_PAYMENT_METHODS,
	/** Confirmed by the payment gateway. */
	online: "Online",
} as const;

export type PosPaymentMethod = keyof typeof PAYMENT_METHODS;

export type PosPayment = {
	id: number;
	payment_method: PosPaymentMethod;
	amount: Money;
	rounding: Money;
	tip: Money;
	tendered: Money | null;
	change: Money | null;
	reference: string | null;
	reason: string | null;
	refund_of_id: number | null;
	created_at: string;
};

export type PosOrder = {
	id: string;
	number: number;
	/** Requests that added a dish. Tells whether one whose answer got lost has worked. */
	applied_keys?: string[];
	/** Starts at 1 each day. This is the number customers listen for. */
	daily_number: number;
	points_earned: number;
	order_type: "dine_in" | "takeaway";
	status: "open" | "paid" | "voided";
	guests: number;
	note: string | null;
	discount_type: "percentage" | "fixed" | "free_item" | null;
	discount_reason: string | null;
	voucher_code: string | null;
	service_charge_rate: Money;
	tax_rate: Money;
	subtotal: Money;
	discount_amount: Money;
	service_charge_amount: Money;
	tax_amount: Money;
	total: Money;
	tip_amount: Money;
	paid_amount: Money;
	refunded_amount: Money;
	balance: Money;
	table: { id: number; table_number: string } | null;
	customer: { id: string; name: string } | null;
	lines: PosOrderLine[];
	payments: PosPayment[];
	einvoice: {
		status: PosEinvoiceStatus;
		error?: string | null;
		share_url: string | null;
	} | null;
	closed_at: string | null;
	created_at: string;
};

export type PosPaymentProfile = {
	enabled: boolean;
	test_mode: boolean;
	/** The rest is only sent to managers. */
	key_id?: string | null;
	has_key_secret?: boolean;
	has_webhook_secret?: boolean;
	webhook_url?: string | null;
};

export type PosOnlinePayment = {
	id: string;
	status:
		| "pending"
		| "paid"
		| "expired"
		| "cancelled"
		| "unapplied"
		| "handled";
	amount: Money;
	url: string;
	error: string | null;
	gateway_payment_id: string | null;
	order_number: number;
	created_at: string;
	/** Only once it is paid. */
	order: PosOrder | null;
};

export type PosOnlinePaymentAction =
	| { type: "cancel" | "retry"; id: string }
	/** reason is how staff solved it, for whoever checks later. */
	| { type: "handled"; id: string; reason: string }
	/** payment_method is how the customer got the money in the end. */
	| {
			type: "refund_handled";
			id: string;
			reason: string;
			payment_method: string;
			register_id?: number;
	  };

/** bounced: on the bill, but the customer did not get the money. The others: Curlec does not confirm it. */
export type PosFailedRefund = {
	id: string;
	status: "bounced" | "sent" | "accepted" | "recorded";
	amount: Money;
	error: string | null;
	gateway_refund_id: string | null;
	order_number: number;
	created_at: string;
};

export type PosGuestPayment = {
	id: string;
	status: PosOnlinePayment["status"];
	amount: Money;
	url: string;
	receipt_id: string | null;
};

export type PosMember = { id: string; name: string; points: number };

export type PosOrderInput = {
	order_type: PosOrder["order_type"];
	table_id?: number;
	guests?: number;
	/** Seats the party of this booking. */
	reservation_id?: string;
};

export type PosReservation = {
	id: string;
	name: string;
	party_size: number;
	notes: string | null;
	start_time: string;
	table_ids: number[];
};

export type PosOrderAction =
	| {
			type: "add_line";
			item_id: number;
			quantity?: number;
			modifiers?: PosModifier[];
			note?: string;
			/** The same key adds the dish once, however often it is sent. */
			idempotency_key?: string;
	  }
	/** Something that is not on the menu. Managers only. */
	| {
			type: "add_line";
			name: string;
			price: string;
			quantity?: number;
			idempotency_key?: string;
	  }
	| { type: "update_line"; line_id: number; quantity: number }
	| { type: "remove_line"; line_id: number; reason?: string; restock?: boolean }
	| { type: "move"; table_id: number | null }
	| { type: "guests"; guests: number }
	| { type: "merge"; order_id: string }
	| { type: "member"; member_id: string | null }
	| { type: "fire"; line_ids?: number[] }
	| { type: "split"; lines: { id: number; quantity: number }[] }
	| {
			type: "discount";
			discount_type: "percentage" | "fixed";
			discount_value: string;
			reason: string;
	  }
	| { type: "voucher"; voucher_code: string; line_id?: number }
	| { type: "remove_discount" }
	| { type: "void"; reason?: string; restock?: boolean }
	| {
			type: "pay";
			payment_method: PosPaymentMethod;
			amount: string;
			tendered?: string;
			tip?: string;
			register_id?: number;
			reference?: string;
			idempotency_key: string;
	  }
	| {
			type: "refund";
			payment_id: number;
			amount: string;
			reason: string;
			register_id?: number;
			idempotency_key: string;
	  };

export type PosKitchenLine = {
	id: number;
	name: string;
	quantity: number;
	modifiers: PosOrderLine["modifiers"];
	note: string | null;
	/** voided stays until the kitchen confirms that it stopped cooking. */
	status: "sent" | "ready" | "served" | "voided";
	sent_at: string;
	station: string | null;
	order: {
		id: string;
		number: number;
		daily_number: number;
		order_type: PosOrder["order_type"];
		note: string | null;
		table_number: string | null;
	};
};

export type PosRegister = {
	id: number;
	name: string;
	has_open_shift: boolean;
};

export type PosShift = {
	id: number;
	register: { id: number; name: string };
	opening_cash: Money;
	counted_cash: Money | null;
	/** Only sent to managers, so cashiers count blind. */
	expected_cash?: Money;
	variance?: Money | null;
	closing_note: string | null;
	/** Without cash for cashiers. */
	payments: {
		payment_method: PosPaymentMethod;
		received: Money;
		refunded: Money;
	}[];
	opened_by: string;
	closed_by: string | null;
	movements: {
		id: number;
		kind: "paid_in" | "paid_out";
		amount: Money;
		reason: string;
	}[];
	created_at: string;
	closed_at: string | null;
};

export type PosShiftAction =
	| { type: "open"; opening_cash: string; register_id?: number }
	| {
			type: "close";
			shift_id: number;
			counted_cash: string;
			closing_note?: string;
	  }
	| {
			type: "movement";
			shift_id: number;
			kind: "paid_in" | "paid_out";
			amount: string;
			reason: string;
			/** The same key moves the cash once, however often it is sent. */
			idempotency_key: string;
	  };

export type PosSalesPeriod = {
	period: string;
	orders_count: number;
	guests: number;
	total: Money;
};

export const AUDIT_ACTIONS = {
	void_item: "Voided item",
	void_order: "Voided order",
	discount: "Discount",
	voucher: "Voucher",
	remove_discount: "Removed discount",
	refund: "Refund",
	open_item: "Open item",
	merge: "Merged bills",
	final_discount: "Discount at payment",
	offline_price: "Offline sale to check",
	resolve_payment: "Solved online payment",
} as const;

export type PosSalesReport = {
	/** Newest first, at most 500. */
	actions: {
		id: number;
		action: keyof typeof AUDIT_ACTIONS;
		detail: string | null;
		amount: Money;
		reason: string | null;
		user: string;
		order_number: number;
		created_at: string;
	}[];
	orders_count: number;
	guests: number;
	subtotal: Money;
	discounts: Money;
	service_charge: Money;
	tax: Money;
	total: Money;
	average_order: Money;
	refunds: Money;
	tips: Money;
	food_cost: Money;
	gross_profit: Money;
	voided_items_count: number;
	voided_items_value: Money;
	payment_methods: {
		payment_method: PosPaymentMethod;
		received: Money;
		refunded: Money;
		net: Money;
	}[];
	items: { name: string; quantity: number; sales: Money; food_cost: Money }[];
	/** period is a date, such as 2027-01-31. */
	days: PosSalesPeriod[];
	/** period is an hour, 00 to 23. */
	hours: PosSalesPeriod[];
	staff: {
		name: string | null;
		orders_count: number;
		discounts: Money;
		total: Money;
	}[];
};

export type PosIngredient = {
	id: number;
	name: string;
	unit: string;
	stock: string;
	low_stock_threshold: string | null;
	unit_cost: Money;
	is_low: boolean;
};

export type PosIngredientInput = {
	name: string;
	unit: string;
	low_stock_threshold: string;
};

export type PosStockAdjustment = {
	kind: "purchase" | "waste" | "stock_count";
	quantity: string;
	unit_cost?: string;
	reason?: string;
};

export type PosSupplierInput = Record<"name" | "phone" | "email", string>;

export type PosSupplier = {
	id: number;
	name: string;
	phone: string | null;
	email: string | null;
};

export type PosPurchaseInput = {
	supplier_id: number;
	note: string;
	lines: { ingredient_id: number; quantity: string; total_cost: string }[];
};

export type PosPurchase = {
	id: number;
	status: "ordered" | "received" | "cancelled";
	note: string | null;
	supplier: PosSupplier;
	user: string | null;
	total: Money;
	created_at: string;
	received_at: string | null;
	lines: {
		id: number;
		name: string;
		unit: string;
		quantity: string;
		received_quantity: string | null;
		total_cost: Money;
	}[];
};

export type PosPurchaseAction =
	| {
			type: "receive";
			id: number;
			lines: { id: number; quantity: string }[];
	  }
	| { type: "cancel"; id: number };

export type PosStockMovement = {
	id: number;
	kind: "purchase" | "sale" | "void_return" | "waste" | "stock_count";
	quantity: string;
	unit_cost: Money;
	reason: string | null;
	user: string | null;
	created_at: string;
};

export type PosTableQrCode = {
	id: number;
	table_number: string;
	section: string;
	token: string;
};

export type PosEinvoiceStatus =
	| "pending"
	| "submitted"
	| "valid"
	| "invalid"
	| "cancelled";

export type PosEinvoice = {
	id: number;
	kind: "individual" | "consolidated" | "refund_note";
	status: PosEinvoiceStatus;
	internal_id: string;
	uuid: string | null;
	amount: Money;
	error: string | null;
	share_url: string | null;
	order_number: number | null;
	buyer_name: string | null;
	period: string | null;
	can_cancel: boolean;
	created_at: string;
	validated_at: string | null;
};

export type PosEinvoiceAction =
	| { type: "consolidate"; month: string }
	| { type: "refresh" | "resend"; id: number }
	| { type: "cancel"; id: number; reason: string };

/** Field names of the buyer and profile forms are the same as in the API. */
export type PosEinvoiceBuyer = Record<string, string>;

export type PosEinvoiceProfile = {
	enabled: boolean;
	environment: "sandbox" | "production";
	has_client_secret: boolean;
	/** Order numbers too big for the monthly summary that have no e-invoice yet. */
	needs_own_einvoice: number[];
	details: Record<string, string | null>;
};

export type PosGuestTable = {
	restaurant_name: string;
	table_number: string;
	accepting: boolean;
	/** Staff have a bill open for this table. Without one, guests can only read the menu. */
	opened: boolean;
	/** The kitchen starts only once the bill is paid. */
	pay_first: boolean;
	/** Diners can pay from this page. */
	online_payment: boolean;
	categories: {
		id: number;
		name: string;
		translations: PosTranslations;
		items: Omit<PosItem, "recipe">[];
	}[];
	orders: {
		number: number;
		total: Money;
		balance: Money;
		lines: {
			id: number;
			name: string;
			quantity: number;
			total: Money;
			status: PosLineStatus;
			modifiers: string[];
		}[];
	}[];
};

/** Narrows down paid orders. */
export type PosOrderFilter = { shiftId?: number; number?: string };

export type PosGuestLine = {
	item_id: number;
	quantity: number;
	note?: string;
	modifiers: PosModifier[];
};

export type PosPublicReceipt = {
	restaurant_name: string;
	timezone: string;
	order: PosOrder;
	can_claim_einvoice: boolean;
	rejection: string | null;
};
