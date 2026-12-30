import { useState } from "react";
import { toast } from "sonner";
import type { ModalContentProps } from "@/components/modal/modal-provider";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
	useFindPosMember,
	usePosOrderAction,
	useRegisterPosMember,
} from "@/server/api/pos";
import type { PosMember, PosOrder } from "@/server/api/pos/schema";
import { ModalForm } from "./form-modal";

export type MemberPayload = { publicId: string; order: PosOrder };

/** Finds a member by phone, or signs up a new one, and puts them on the bill. */
export function MemberModal({
	payload: { publicId, order },
	close,
}: ModalContentProps<MemberPayload>) {
	const action = usePosOrderAction(publicId, order.id);
	const find = useFindPosMember(publicId);
	const register = useRegisterPosMember(publicId);
	const [phone, setPhone] = useState("");
	const [name, setName] = useState("");
	const [isNew, setIsNew] = useState(false);

	const attach = async (member: PosMember) => {
		await action.mutateAsync({ type: "member", member_id: member.id });
		toast.success(`${member.name} has ${member.points} points`);
		close();
	};

	return (
		<ModalForm
			close={close}
			submitLabel={isNew ? "Sign up" : "Find"}
			onSubmit={async () => {
				if (isNew) return attach(await register.mutateAsync({ phone, name }));
				const member = await find.mutateAsync(phone);
				if (member) return attach(member);
				setIsNew(true);
			}}
		>
			<div className="grid gap-1.5">
				<Label htmlFor="pos-member-phone">Phone number</Label>
				<Input
					id="pos-member-phone"
					type="tel"
					inputMode="tel"
					autoComplete="off"
					required
					placeholder="012-345 6789"
					value={phone}
					onChange={(event) => {
						setPhone(event.target.value);
						setIsNew(false);
					}}
				/>
			</div>
			{isNew && (
				<div className="grid gap-1.5">
					<p role="status" className="text-muted-foreground text-sm">
						No member has this number. Enter a name to sign them up.
					</p>
					<Label htmlFor="pos-member-name">Name</Label>
					<Input
						id="pos-member-name"
						autoFocus
						autoComplete="off"
						required
						value={name}
						onChange={(event) => setName(event.target.value)}
					/>
				</div>
			)}
		</ModalForm>
	);
}
