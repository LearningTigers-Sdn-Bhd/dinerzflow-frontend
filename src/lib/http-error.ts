export function hasHttpStatus(error: unknown): error is { status: number } {
	return (
		typeof error === "object" &&
		error !== null &&
		"status" in error &&
		typeof error.status === "number"
	);
}

export function isForbiddenOrNotFoundError(error: unknown) {
	return hasHttpStatus(error) && (error.status === 403 || error.status === 404);
}
