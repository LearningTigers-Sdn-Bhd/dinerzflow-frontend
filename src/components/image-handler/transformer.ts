import type { Operations, TransformerFunction } from "unpic";

export const dinerzflowTransformer: TransformerFunction<
	Operations,
	undefined
> = (src: string | URL, operations: Operations) => {
	const { width, height, format } = operations;
	const srcString = src.toString();

	// If it's not our image service URL, return as is
	if (
		!srcString.includes("localhost:3001") &&
		!srcString.includes("image-service")
	) {
		return srcString;
	}

	const url = new URL(`${srcString}/opt`);

	if (width) {
		url.searchParams.set("w", width.toString());
	}
	if (height) {
		url.searchParams.set("h", height.toString());
	}
	if (format) {
		// Map unpic formats to our service types
		const type = format === "jpg" ? "jpeg" : format;
		url.searchParams.set("type", type);
	}

	return url.toString();
};
