// Money arrives as a decimal string and is only turned into a number for display.
export type Money = string;

export type PosModifierGroup = {
	name: string;
	min: number;
	max: number;
	options: { name: string; price: Money | number }[];
};

export type PosItem = {
	id: number;
	name: string;
	price: Money;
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
	items: PosItem[];
};

export type PosItemInput = Omit<PosItem, "id" | "image_url">;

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
};

export const PAYMENT_METHODS = {
	cash: "Cash",
	card: "Card",
	ewallet: "E-wallet",
	duitnow_qr: "DuitNow QR",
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

export type PosOrderInput = {
	order_type: PosOrder["order_type"];
	table_id?: number;
	guests?: number;
};

export type PosOrderAction =
	| {
			type: "add_line";
			item_id: number;
			quantity?: number;
			modifiers?: PosModifier[];
			note?: string;
	  }
	| { type: "update_line"; line_id: number; quantity: number }
	| { type: "remove_line"; line_id: number; reason?: string; restock?: boolean }
	| { type: "move"; table_id: number | null }
	| { type: "fire" }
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
	status: "sent" | "ready" | "served";
	sent_at: string;
	order: {
		id: string;
		number: number;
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
	  };

export type PosSalesReport = {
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
	top_items: { name: string; quantity: number; sales: Money }[];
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
	categories: {
		id: number;
		name: string;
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
