import { readSetting } from "./device";
import { encodeImage, OPEN_DRAWER } from "./escpos";
import type { PrintRow } from "./print-rows";

// TypeScript has no types for WebUSB and Web Serial. These cover only what is used here.
type UsbDevice = {
	productName?: string;
	opened: boolean;
	configuration: {
		interfaces: {
			interfaceNumber: number;
			alternate: {
				interfaceClass: number;
				endpoints: { endpointNumber: number; direction: "in" | "out" }[];
			};
		}[];
	} | null;
	open(): Promise<void>;
	close(): Promise<void>;
	selectConfiguration(value: number): Promise<void>;
	claimInterface(number: number): Promise<void>;
	transferOut(endpoint: number, data: Uint8Array): Promise<unknown>;
};
type SerialPort = {
	writable: WritableStream<Uint8Array> | null;
	open(options: { baudRate: number }): Promise<void>;
	close(): Promise<void>;
};
type DeviceNavigator = Navigator & {
	usb?: {
		getDevices(): Promise<UsbDevice[]>;
		requestDevice(options: {
			filters: { classCode: number }[];
		}): Promise<UsbDevice>;
	};
	serial?: {
		getPorts(): Promise<SerialPort[]>;
		requestPort(): Promise<SerialPort>;
	};
};

const PRINTER_CLASS = 7;
// shortcut: one speed for wired serial printers, add a setting when one needs another. Bluetooth ignores it.
const BAUD_RATE = 9600;
const PAPER_DOTS: Record<string, number> = { "80": 576, "58": 384 };

const devices = () => navigator as DeviceNavigator;

export const canUseUsb = () => Boolean(devices().usb);
export const canUseSerial = () => Boolean(devices().serial);

/** Opens the browser's own device picker. The browser remembers the choice. */
export const connectUsbPrinter = () =>
	devices().usb?.requestDevice({ filters: [{ classCode: PRINTER_CLASS }] });
export const connectSerialPrinter = () => devices().serial?.requestPort();

export async function hasPrinter(): Promise<boolean> {
	const [usb, serial] = await Promise.all([
		devices().usb?.getDevices(),
		devices().serial?.getPorts(),
	]);
	return Boolean(usb?.length || serial?.length);
}

async function sendToUsb(device: UsbDevice, bytes: Uint8Array) {
	await device.open();
	try {
		if (!device.configuration) await device.selectConfiguration(1);
		const printer = device.configuration?.interfaces.find(
			(candidate) => candidate.alternate.interfaceClass === PRINTER_CLASS,
		);
		const endpoint = printer?.alternate.endpoints.find(
			(candidate) => candidate.direction === "out",
		);
		if (!printer || !endpoint) throw new Error("This USB device cannot print.");
		await device.claimInterface(printer.interfaceNumber);
		await device.transferOut(endpoint.endpointNumber, bytes);
	} finally {
		await device.close();
	}
}

async function sendToSerial(port: SerialPort, bytes: Uint8Array) {
	await port.open({ baudRate: BAUD_RATE });
	try {
		const writer = port.writable?.getWriter();
		if (!writer) throw new Error("This serial device cannot print.");
		await writer.write(bytes);
		await writer.close();
	} finally {
		await port.close();
	}
}

// Two jobs at once would both try to open the printer.
let queue: Promise<unknown> = Promise.resolve();

function send(bytes: Uint8Array): Promise<void> {
	const job = queue.then(async () => {
		const [usb] = (await devices().usb?.getDevices()) ?? [];
		if (usb) return sendToUsb(usb, bytes);
		const [serial] = (await devices().serial?.getPorts()) ?? [];
		if (serial) return sendToSerial(serial, bytes);
		throw new Error("No receipt printer is connected.");
	});
	queue = job.catch(() => undefined);
	return job;
}

export const openDrawer = () => send(OPEN_DRAWER);

const loadImage = (src: string) =>
	new Promise<HTMLImageElement>((resolve, reject) => {
		const image = new window.Image();
		image.onload = () => resolve(image);
		image.onerror = () => reject(new Error("The QR code could not be drawn."));
		image.src = src;
	});

/** Breaks text into lines that fit. Falls back to single characters, for Chinese and long words. */
function wrap(
	context: CanvasRenderingContext2D,
	text: string,
	maxWidth: number,
): string[] {
	const lines: string[] = [];
	let line = "";
	for (const word of text.split(/(?<= )/)) {
		if (context.measureText(line + word).width <= maxWidth) {
			line += word;
			continue;
		}
		if (line) lines.push(line);
		line = "";
		for (const character of word) {
			if (line && context.measureText(line + character).width > maxWidth) {
				lines.push(line);
				line = "";
			}
			line += character;
		}
	}
	return [...lines, line];
}

export async function printRows(rows: PrintRow[]): Promise<void> {
	const width = PAPER_DOTS[readSetting("paper") ?? "80"] ?? PAPER_DOTS["80"];
	const canvas = document.createElement("canvas");
	canvas.width = width;
	// Resizing clears a canvas, so it starts taller than any receipt and only the used part is sent.
	canvas.height = 1200 + rows.length * 120;
	const context = canvas.getContext("2d", { willReadFrequently: true });
	if (!context) throw new Error("This browser cannot draw the receipt.");
	context.fillStyle = "#fff";
	context.fillRect(0, 0, canvas.width, canvas.height);
	context.fillStyle = "#000";
	context.textBaseline = "top";

	let y = 0;
	for (const row of rows) {
		if (row.kind === "rule") {
			for (let x = 0; x < width; x += 12) context.fillRect(x, y + 10, 6, 2);
			y += 22;
		} else if (row.kind === "image") {
			const size = 240;
			context.imageSmoothingEnabled = false;
			context.drawImage(
				await loadImage(row.src),
				(width - size) / 2,
				y,
				size,
				size,
			);
			y += size + 8;
		} else {
			const size = row.large ? 40 : 24;
			context.font = `${row.bold || row.large ? "bold " : ""}${size}px monospace`;
			const right = row.right ?? "";
			const rightWidth = right ? context.measureText(right).width : 0;
			const lines = wrap(
				context,
				row.left,
				width - (right ? rightWidth + 16 : 0),
			);
			context.fillText(right, width - rightWidth, y);
			for (const line of lines) {
				const x = row.center
					? (width - context.measureText(line.trimEnd()).width) / 2
					: 0;
				context.fillText(line, x, y);
				y += size * 1.25;
			}
		}
	}

	const height = Math.ceil(y);
	const picture = context.getImageData(0, 0, width, height);
	await send(encodeImage(picture.data, width, height));
}
