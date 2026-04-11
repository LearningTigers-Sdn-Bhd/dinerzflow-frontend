import type { Element, Root } from "hast";
import { toString as hastToString } from "hast-util-to-string";
import rehypeAutolinkHeadings from "rehype-autolink-headings";
import rehypeSanitize, { defaultSchema } from "rehype-sanitize";
import rehypeSlug from "rehype-slug";
import rehypeStringify from "rehype-stringify";
import remarkGfm from "remark-gfm";
import remarkParse from "remark-parse";
import remarkRehype from "remark-rehype";
import { unified } from "unified";
import { visit } from "unist-util-visit";

type HeadingTagName = "h1" | "h2" | "h3" | "h4" | "h5" | "h6";

const HEADING_TAGS = new Set<HeadingTagName>([
	"h1",
	"h2",
	"h3",
	"h4",
	"h5",
	"h6",
]);

export type MarkdownHeading = {
	id: string;
	text: string;
	level: number;
};

export type MarkdownResult = {
	markup: string;
	headings: Array<MarkdownHeading>;
};

const MARKDOWN_SANITIZE_SCHEMA = {
	...defaultSchema,
	clobberPrefix: "",
};

function getHeadingLevel(tagName: HeadingTagName) {
	return Number(tagName.slice(1));
}

function isHeadingElement(
	node: unknown,
): node is Element & { tagName: HeadingTagName } {
	if (!node || typeof node !== "object") {
		return false;
	}

	const candidate = node as { type?: unknown; tagName?: unknown };
	if (candidate.type !== "element" || typeof candidate.tagName !== "string") {
		return false;
	}

	return HEADING_TAGS.has(candidate.tagName as HeadingTagName);
}

function collectHeadings(headings: Array<MarkdownHeading>) {
	return () => (tree: Root) => {
		visit(tree, "element", (node) => {
			if (!isHeadingElement(node)) {
				return;
			}

			headings.push({
				id: typeof node.properties?.id === "string" ? node.properties.id : "",
				text: hastToString(node),
				level: getHeadingLevel(node.tagName),
			});
		});
	};
}

export async function renderMarkdown(content: string): Promise<MarkdownResult> {
	const headings: Array<MarkdownHeading> = [];

	const result = await unified()
		.use(remarkParse)
		.use(remarkGfm)
		.use(remarkRehype)
		.use(rehypeSlug)
		.use(rehypeAutolinkHeadings, { behavior: "wrap" })
		.use(collectHeadings(headings))
		.use(rehypeSanitize, MARKDOWN_SANITIZE_SCHEMA)
		.use(rehypeStringify)
		.process(content);

	return {
		markup: result.toString(),
		headings,
	};
}

export async function renderMarkdownToHtml(markdown: string) {
	const result = await renderMarkdown(markdown);
	return result.markup;
}
