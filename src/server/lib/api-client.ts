import { HTTPError, type Options } from "ky";
import ky from "./ky";
import type { PaginationMeta } from "./types";

export interface V2Envelope<T> {
	data: T;
	meta?: {
		current_page: number;
		total_pages: number;
		total_count: number;
		per_page: number;
	};
	errors?: Array<{
		code: string;
		message: string;
		detail?: string;
	}> | null;
}

export interface ApiResponse<T> {
	data: T;
	meta?: PaginationMeta;
	response: Response;
}

export class ApiError extends Error {
	constructor(
		public errors: V2Envelope<unknown>["errors"],
		public status: number,
	) {
		super(errors?.[0]?.message || "API Error");
		this.name = "ApiError";
	}
}

/**
 * A typed wrapper for the v2 API envelope { data, meta, errors }.
 * Throws an ApiError if the 'errors' array is present or if the status is not 2xx.
 */
export async function apiRequest<T>(
	url: string,
	options?: Options,
): Promise<ApiResponse<T>> {
	try {
		const response = await ky(url, options);

		// v2 API always returns JSON envelope unless it's a 204 No Content
		if (response.status === 204) {
			return { data: null as T, response };
		}

		const json = await response.json<V2Envelope<T>>();

		if (json.errors && json.errors.length > 0) {
			throw new ApiError(json.errors, response.status);
		}

		const result: ApiResponse<T> = {
			data: json.data,
			response,
		};

		if (json.meta) {
			result.meta = {
				page: json.meta.current_page,
				totalPages: json.meta.total_pages,
				total: json.meta.total_count,
				limit: json.meta.per_page,
			};
		}

		return result;
	} catch (error) {
		if (error instanceof HTTPError) {
			const status = error.response.status;
			// ky has already read the body, so error.response.json() would fail here.
			// It is a string or undefined when the body is not JSON.
			const json = error.data as Partial<V2Envelope<unknown>> | undefined;

			if (json?.errors) {
				throw new ApiError(json.errors, status);
			}
		}
		throw error;
	}
}
/**
 * Helper for GET requests
 */
apiRequest.get = <T>(url: string, options?: Options) =>
	apiRequest<T>(url, { ...options, method: "GET" });

/**
 * Helper for POST requests
 */
apiRequest.post = <T>(url: string, options?: Options) =>
	apiRequest<T>(url, { ...options, method: "POST" });

/**
 * Helper for PUT requests
 */
apiRequest.put = <T>(url: string, options?: Options) =>
	apiRequest<T>(url, { ...options, method: "PUT" });

/**
 * Helper for PATCH requests
 */
apiRequest.patch = <T>(url: string, options?: Options) =>
	apiRequest<T>(url, { ...options, method: "PATCH" });

/**
 * Helper for DELETE requests
 */
apiRequest.delete = <T>(url: string, options?: Options) =>
	apiRequest<T>(url, { ...options, method: "DELETE" });
