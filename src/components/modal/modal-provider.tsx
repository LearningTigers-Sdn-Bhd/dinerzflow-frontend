import type { ComponentType, ReactNode } from "react";
import {
	createContext,
	useCallback,
	useContext,
	useMemo,
	useRef,
	useState,
} from "react";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";

export type ModalSize = "sm" | "md" | "lg" | "xl" | "full";

export type ModalContentProps<TPayload> = {
	payload: TPayload;
	close: () => void;
};

export type ModalConfig<TPayload> = {
	title?: string;
	description?: string;
	size?: ModalSize;
	showCloseButton?: boolean;
	contentClassName?: string;
	Content: ComponentType<ModalContentProps<TPayload>>;
	payload: TPayload;
};

type ActiveModal = {
	id: number;
	title?: string;
	description?: string;
	size: ModalSize;
	showCloseButton: boolean;
	contentClassName?: string;
	Content: ComponentType<ModalContentProps<unknown>>;
	payload: unknown;
};

type ModalContextValue = {
	isOpen: boolean;
	activeModal: ActiveModal | null;
	open: <TPayload>(config: ModalConfig<TPayload>) => void;
	replace: <TPayload>(config: ModalConfig<TPayload>) => void;
	close: () => void;
};

const ModalContext = createContext<ModalContextValue | null>(null);

const sizeClassMap: Record<ModalSize, string> = {
	sm: "sm:max-w-sm",
	md: "sm:max-w-md",
	lg: "sm:max-w-lg",
	xl: "sm:max-w-xl",
	full: "max-w-none",
};

function toActiveModal<TPayload>(
	id: number,
	config: ModalConfig<TPayload>,
): ActiveModal {
	return {
		id,
		title: config.title,
		description: config.description,
		size: config.size ?? "md",
		showCloseButton: config.showCloseButton ?? false,
		contentClassName: config.contentClassName,
		Content: config.Content as ComponentType<ModalContentProps<unknown>>,
		payload: config.payload,
	};
}

export function ModalProvider({ children }: { children: ReactNode }) {
	const [modalStack, setModalStack] = useState<ActiveModal[]>([]);
	const idCounter = useRef(0);

	// Pop the top modal off the stack
	const close = useCallback(() => {
		setModalStack((stack) => stack.slice(0, -1));
	}, []);

	// Push a new modal onto the stack
	const open = useCallback(<TPayload,>(config: ModalConfig<TPayload>) => {
		const id = ++idCounter.current;
		setModalStack((stack) => [...stack, toActiveModal(id, config)]);
	}, []);

	// Replace the top modal (same as before — no unmount flash for sub-modal navigation)
	const replace = useCallback(<TPayload,>(config: ModalConfig<TPayload>) => {
		const id = ++idCounter.current;
		setModalStack((stack) => {
			if (stack.length === 0) return [toActiveModal(id, config)];
			return [...stack.slice(0, -1), toActiveModal(id, config)];
		});
	}, []);

	const topModal = modalStack[modalStack.length - 1] ?? null;

	const contextValue = useMemo<ModalContextValue>(
		() => ({
			isOpen: modalStack.length > 0,
			activeModal: topModal,
			open,
			replace,
			close,
		}),
		[modalStack.length, topModal, close, open, replace],
	);

	return (
		<ModalContext.Provider value={contextValue}>
			{children}
			{/* Render each modal in the stack. Only the topmost is open=true; the rest
			    stay mounted (open=false) so their form state is preserved. */}
			{modalStack.map((modal, index) => {
				const isTop = index === modalStack.length - 1;
				const Content = modal.Content;

				return (
					<Dialog
						key={modal.id}
						open={isTop}
						onOpenChange={(nextOpen) => !nextOpen && isTop && close()}
					>
						<DialogContent
							showCloseButton={modal.showCloseButton}
							variant={modal.size === "full" ? "fullscreen" : "default"}
							className={`${sizeClassMap[modal.size]} ${modal.contentClassName ?? ""}`}
						>
							{modal.title || modal.description ? (
								<DialogHeader>
									{modal.title ? (
										<DialogTitle>{modal.title}</DialogTitle>
									) : null}
									{modal.description ? (
										<DialogDescription>{modal.description}</DialogDescription>
									) : null}
								</DialogHeader>
							) : null}
							<Content payload={modal.payload} close={close} />
						</DialogContent>
					</Dialog>
				);
			})}
		</ModalContext.Provider>
	);
}

export function useModalContext() {
	const context = useContext(ModalContext);

	if (!context) {
		throw new Error("useModal must be used within ModalProvider");
	}

	return context;
}
