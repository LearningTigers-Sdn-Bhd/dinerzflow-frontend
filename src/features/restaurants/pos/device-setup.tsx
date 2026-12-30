import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useSyncExternalStore } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
	NativeSelect,
	NativeSelectOption,
} from "@/components/ui/native-select";
import { Switch } from "@/components/ui/switch";
import { useModal } from "@/hooks/use-modal";
import { useDeletePosRegister, useSavePosRegister } from "@/server/api/pos";
import { readSetting, subscribeToSettings, writeSetting } from "./device";
import { FieldsModal } from "./modals/form-modal";
import {
	canUseSerial,
	canUseUsb,
	connectSerialPrinter,
	connectUsbPrinter,
	hasPrinter,
	openDrawer,
	printRows,
} from "./printer";
import { usePosRegister } from "./use-pos-register";

const PRINTER_KEY = ["pos-printer"];

export function useSetting(key: string) {
	return useSyncExternalStore(
		subscribeToSettings,
		() => readSetting(key),
		() => null,
	);
}

/** Which till this device is, and the printer plugged into it. */
export function DeviceSetup({
	publicId,
	canManage,
}: {
	publicId: string;
	canManage: boolean;
}) {
	const { open } = useModal();
	const queryClient = useQueryClient();
	const { registers, register, choose } = usePosRegister(publicId);
	const saveRegister = useSavePosRegister(publicId);
	const deleteRegister = useDeletePosRegister(publicId);
	const paper = useSetting("paper") ?? "80";
	const dockets = useSetting("dockets") === "on";
	const { data: printer } = useQuery({
		queryKey: PRINTER_KEY,
		queryFn: async () => ({
			connected: await hasPrinter(),
			usb: canUseUsb(),
			serial: canUseSerial(),
		}),
	});

	const run = async (job: () => Promise<unknown> | undefined) => {
		try {
			await job();
		} catch (error) {
			// Closing the browser's device picker is not a failure.
			if ((error as Error).name !== "NotFoundError") {
				toast.error((error as Error).message);
			}
		}
		await queryClient.invalidateQueries({ queryKey: PRINTER_KEY });
	};

	const editRegister = (id?: number, name?: string) =>
		open({
			title: id ? "Rename till" : "New till",
			Content: FieldsModal,
			payload: {
				fields: [{ name: "name", label: "Name", defaultValue: name }],
				submitLabel: "Save",
				onSubmit: (values) =>
					saveRegister.mutateAsync({ id, name: values.name }),
			},
		});

	return (
		<section
			aria-label="This device"
			className="grid gap-4 rounded-xl border bg-card p-4 text-sm"
		>
			<h2 className="font-semibold text-base">This device</h2>
			<div className="grid gap-1.5">
				<Label htmlFor="pos-register">Till</Label>
				<NativeSelect
					id="pos-register"
					className="w-full"
					value={register?.id ?? ""}
					onChange={(event) => choose(Number(event.target.value))}
				>
					{registers.map((option) => (
						<NativeSelectOption key={option.id} value={option.id}>
							{option.name}
							{option.has_open_shift ? " (shift open)" : ""}
						</NativeSelectOption>
					))}
				</NativeSelect>
				{canManage && register && (
					<div className="flex flex-wrap gap-2">
						<Button size="sm" variant="outline" onClick={() => editRegister()}>
							New till
						</Button>
						<Button
							size="sm"
							variant="outline"
							onClick={() => editRegister(register.id, register.name)}
						>
							Rename
						</Button>
						<Button
							size="sm"
							variant="outline"
							disabled={registers.length === 1 || deleteRegister.isPending}
							onClick={() => deleteRegister.mutate(register.id)}
						>
							Delete
						</Button>
					</div>
				)}
			</div>

			<div className="grid justify-items-start gap-2 border-t pt-4">
				<h3 className="font-medium">Customer screen</h3>
				<p className="text-muted-foreground">
					Shows the customer their items, the total and the change. Drag the
					window to the second monitor, then press Full screen.
				</p>
				<Button
					variant="outline"
					onClick={() =>
						window.open(
							`/pos/display/${publicId}`,
							"pos-customer-screen",
							"popup,width=1024,height=768",
						)
					}
				>
					Open customer screen
				</Button>
			</div>

			<div className="grid justify-items-start gap-2 border-t pt-4">
				<h3 className="font-medium">Order status screen</h3>
				<p className="text-muted-foreground">
					Shows takeaway and walk-in numbers as Preparing or Ready to collect.
					It also works on a TV or tablet: sign in there and open it from this
					page.
				</p>
				<Button
					variant="outline"
					onClick={() =>
						window.open(
							`/pos/status/${publicId}`,
							"pos-status-screen",
							"popup,width=1280,height=720",
						)
					}
				>
					Open order status screen
				</Button>
			</div>

			<div className="grid gap-2 border-t pt-4">
				<h3 className="font-medium">Receipt printer</h3>
				{printer?.connected ? (
					<p className="text-success-foreground">Connected</p>
				) : (
					<p className="text-muted-foreground">
						{printer && !printer.usb && !printer.serial
							? "This browser can only use its own print dialog. Chrome or Edge on a computer or Android can print straight to a receipt printer."
							: "Not connected. Receipts open the print dialog of the browser."}
					</p>
				)}
				<div className="flex flex-wrap gap-2">
					{printer?.usb && (
						<Button
							size="sm"
							variant="outline"
							onClick={() => run(connectUsbPrinter)}
						>
							Connect USB printer
						</Button>
					)}
					{printer?.serial && (
						<Button
							size="sm"
							variant="outline"
							onClick={() => run(connectSerialPrinter)}
						>
							Connect Bluetooth or serial printer
						</Button>
					)}
					{printer?.connected && (
						<>
							<Button
								size="sm"
								variant="outline"
								onClick={() =>
									run(() =>
										printRows([
											{ kind: "text", left: "DinerzFlow", large: true },
											{ kind: "text", left: "Test print", right: "RM 1.00" },
										]),
									)
								}
							>
								Test print
							</Button>
							<Button
								size="sm"
								variant="outline"
								onClick={() => run(openDrawer)}
							>
								Open drawer
							</Button>
						</>
					)}
				</div>
				{printer?.connected && (
					<>
						<Label htmlFor="pos-paper">Paper width</Label>
						<NativeSelect
							id="pos-paper"
							className="w-full"
							value={paper}
							onChange={(event) => writeSetting("paper", event.target.value)}
						>
							<NativeSelectOption value="80">80 mm</NativeSelectOption>
							<NativeSelectOption value="58">58 mm</NativeSelectOption>
						</NativeSelect>
						<div className="flex items-center gap-3">
							<Switch
								id="pos-dockets"
								checked={dockets}
								onCheckedChange={(on) =>
									writeSetting("dockets", on ? "on" : "off")
								}
							/>
							<Label htmlFor="pos-dockets">
								Print a kitchen docket when this device sends an order
							</Label>
						</div>
					</>
				)}
			</div>
		</section>
	);
}
