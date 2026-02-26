import type { ImageProps as UnpicImageProps } from "@unpic/react/base";
import { Image as UnpicImage } from "@unpic/react/base";
import type { Operations } from "unpic";
import { cn } from "@/lib/utils";
import { dinerzflowTransformer } from "./transformer";

type UnpicBaseProps = UnpicImageProps<Operations, undefined>;

export interface ImageProps
	extends Omit<UnpicBaseProps, "transformer" | "layout"> {
	/**
	 * The token or full URL of the image.
	 * If only a token is provided, it will be prefixed with the image service URL.
	 */
	src: string;
	layout?: "fixed" | "constrained" | "fullWidth";
}

export function Image({
	src,
	className,
	layout = "constrained",
	...props
}: ImageProps) {
	// If src is just a token (no http), prefix it with the service URL
	const fullSrc =
		src.startsWith("http") || src.startsWith("/")
			? src
			: `${import.meta.env.VITE_IMAGE_SERVICE_URL}/${src}`;

	const imageProps = {
		src: fullSrc,
		transformer: dinerzflowTransformer,
		layout,
		className: cn("antialiased", className),
		...props,
	} as UnpicBaseProps;

	return <UnpicImage {...imageProps} />;
}
