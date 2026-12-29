import { afterEach, expect, it, vi } from "vitest";
import { apiRequest } from "./api-client";

afterEach(() => vi.unstubAllGlobals());

it("shows the reason the API gave for a refusal", async () => {
	vi.stubGlobal("fetch", async () =>
		Response.json(
			{
				data: null,
				errors: [{ code: "error", message: "Open a shift first" }],
			},
			{ status: 422 },
		),
	);
	await expect(
		apiRequest.post("http://localhost/orders", { json: {} }),
	).rejects.toMatchObject({ message: "Open a shift first", status: 422 });
});
