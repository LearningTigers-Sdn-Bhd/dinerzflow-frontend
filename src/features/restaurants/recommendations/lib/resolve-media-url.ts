export function resolveMediaUrl(url?: string | null): string {
	if (!url) {
		return "";
	}

	const normalizedUrl = url.trim();

	if (/^https?:\/\//i.test(normalizedUrl)) {
		return normalizedUrl;
	}

	const apiBaseUrl = import.meta.env.PUBLIC_API_BASE_URL;

	if (!apiBaseUrl) {
		return "";
	}

	try {
		return new URL(normalizedUrl, apiBaseUrl).toString();
	} catch {
		return "";
	}
}
