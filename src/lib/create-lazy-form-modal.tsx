import { createElement, type LazyExoticComponent, Suspense } from "react";
import { Spinner } from "@/components/ui/spinner";

const ModalFallback = createElement(
	"div",
	{ className: "flex min-h-28 items-center justify-center" },
	createElement(Spinner, { className: "h-5 w-5" }),
);

/**
 * Wraps a lazy-imported form component in a Suspense boundary with a spinner
 * fallback, producing a modal-safe component that accepts arbitrary props.
 *
 * Usage:
 *   const LazyMyForm = lazy(() => import("./my-form").then(m => ({ default: m.MyForm })));
 *   const MyFormModal = createLazyFormModal(LazyMyForm);
 *   // Then pass MyFormModal as `Content` to useModal's `open()`
 */
export function createLazyFormModal(
	// biome-ignore lint/suspicious/noExplicitAny: props are forwarded as-is to the lazy component
	LazyComponent: LazyExoticComponent<(props: any) => React.ReactNode>,
) {
	return function LazyFormModal(props: unknown) {
		return createElement(
			Suspense,
			{ fallback: ModalFallback },
			createElement(LazyComponent, props as never),
		);
	};
}
