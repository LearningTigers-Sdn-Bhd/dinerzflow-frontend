import { defineCollection, defineConfig } from "@content-collections/core";
import { z } from "zod";
import { renderMarkdown } from "./src/utils/markdown";

const disclosures = defineCollection({
	name: "disclosures",
	directory: "src/contents/disclosure",
	include: "*.md",
	schema: z.object({
		title: z.string(),
		date: z.string(),
		description: z.string().optional(),
		seoTitle: z.string().optional(),
		seoDescription: z.string().optional(),
		content: z.string(),
	}),
	transform: async (doc) => {
		const result = await renderMarkdown(doc.content);

		return {
			...doc,
			html: result.markup,
			headings: result.headings,
			slug: doc._meta.path,
		};
	},
});

export default defineConfig({
	content: [disclosures],
});
