import type { PosLanguage } from "@/server/api/pos/schema";

const EN = {
	table: "Table",
	closed:
		"You can read the menu, but the kitchen is not taking orders here right now. Please ask our staff.",
	askToOpen: "To order, please ask our staff to open your table.",
	yourOrder: "Your order",
	toPay: "To pay, with charges and tax",
	payFirst:
		"Pay at the counter and tell them your table number. The kitchen starts once you have paid.",
	notPaid: "Not paid yet",
	draft: "Waiting for staff",
	sent: "In the kitchen",
	ready: "Ready",
	served: "Served",
	add: "Add",
	basket: "Basket",
	send: "Send order",
	sending: "Sending...",
	orderSent: "Order sent",
	orderReceived: "Order received. Please pay at the counter.",
	note: "Note for the kitchen",
	addToOrder: "Add to order",
	cancel: "Cancel",
	optional: "Optional",
	atLeast: "Choose at least",
	upTo: "up to",
	payNow: "Pay now",
	openPayment: "Open the payment page",
	waitingPayment: "Come back here after you paid. This page updates by itself.",
	paid: "Payment received. Thank you!",
	receipt: "Open your receipt",
	paymentProblem: "The payment did not close this bill. Please ask our staff.",
};

export type GuestText = typeof EN;
export type GuestLanguage = "en" | PosLanguage;

export const GUEST_LANGUAGES: Record<GuestLanguage, string> = {
	en: "English",
	ms: "Bahasa Melayu",
	zh: "中文",
};

export const GUEST_TEXT: Record<GuestLanguage, GuestText> = {
	en: EN,
	ms: {
		table: "Meja",
		closed:
			"Anda boleh melihat menu, tetapi dapur tidak menerima pesanan sekarang. Sila tanya staf kami.",
		askToOpen: "Untuk memesan, sila minta staf kami membuka meja anda.",
		yourOrder: "Pesanan anda",
		toPay: "Jumlah perlu dibayar, termasuk caj dan cukai",
		payFirst:
			"Sila bayar di kaunter dan beritahu nombor meja anda. Dapur akan mula selepas anda membayar.",
		notPaid: "Belum dibayar",
		draft: "Menunggu staf",
		sent: "Di dapur",
		ready: "Siap",
		served: "Dihidang",
		add: "Tambah",
		basket: "Bakul",
		send: "Hantar pesanan",
		sending: "Menghantar...",
		orderSent: "Pesanan dihantar",
		orderReceived: "Pesanan diterima. Sila bayar di kaunter.",
		note: "Nota untuk dapur",
		addToOrder: "Tambah ke pesanan",
		cancel: "Batal",
		optional: "Pilihan",
		atLeast: "Pilih sekurang-kurangnya",
		upTo: "hingga",
		payNow: "Bayar sekarang",
		openPayment: "Buka halaman pembayaran",
		waitingPayment:
			"Kembali ke sini selepas membayar. Halaman ini dikemas kini sendiri.",
		paid: "Bayaran diterima. Terima kasih!",
		receipt: "Buka resit anda",
		paymentProblem:
			"Bayaran tidak dapat menutup bil ini. Sila tanya staf kami.",
	},
	zh: {
		table: "桌号",
		closed: "您可以浏览菜单，但厨房目前不接单。请询问我们的员工。",
		askToOpen: "如需点餐，请让我们的员工为您开台。",
		yourOrder: "您的订单",
		toPay: "应付总额（含服务费和税）",
		payFirst: "请到柜台付款并告知桌号。付款后厨房才会开始准备。",
		notPaid: "未付款",
		draft: "等待员工确认",
		sent: "厨房准备中",
		ready: "已备好",
		served: "已上菜",
		add: "添加",
		basket: "购物篮",
		send: "提交订单",
		sending: "提交中...",
		orderSent: "订单已提交",
		orderReceived: "已收到订单。请到柜台付款。",
		note: "给厨房的备注",
		addToOrder: "加入订单",
		cancel: "取消",
		optional: "可选",
		atLeast: "至少选择",
		upTo: "最多",
		payNow: "立即付款",
		openPayment: "打开付款页面",
		waitingPayment: "付款后请返回此页面，页面会自动更新。",
		paid: "已收到付款，谢谢！",
		receipt: "打开收据",
		paymentProblem: "付款未能结清此账单。请询问我们的员工。",
	},
};

/** The name in the diner's language, or the normal name when nobody translated it. */
export const translated = (
	thing: { name: string; translations: Partial<Record<PosLanguage, string>> },
	language: GuestLanguage,
) => (language !== "en" && thing.translations[language]) || thing.name;
