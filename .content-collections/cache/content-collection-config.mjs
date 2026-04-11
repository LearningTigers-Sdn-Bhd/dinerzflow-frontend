// content-collections.ts
import { defineCollection, defineConfig } from "@content-collections/core";
import { z } from "zod";

// src/utils/markdown.ts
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
var HEADING_TAGS = /* @__PURE__ */ new Set([
  "h1",
  "h2",
  "h3",
  "h4",
  "h5",
  "h6"
]);
var MARKDOWN_SANITIZE_SCHEMA = {
  ...defaultSchema,
  clobberPrefix: ""
};
function getHeadingLevel(tagName) {
  return Number(tagName.slice(1));
}
function isHeadingElement(node) {
  if (!node || typeof node !== "object") {
    return false;
  }
  const candidate = node;
  if (candidate.type !== "element" || typeof candidate.tagName !== "string") {
    return false;
  }
  return HEADING_TAGS.has(candidate.tagName);
}
function collectHeadings(headings) {
  return () => (tree) => {
    visit(tree, "element", (node) => {
      if (!isHeadingElement(node)) {
        return;
      }
      headings.push({
        id: typeof node.properties?.id === "string" ? node.properties.id : "",
        text: hastToString(node),
        level: getHeadingLevel(node.tagName)
      });
    });
  };
}
async function renderMarkdown(content) {
  const headings = [];
  const result = await unified().use(remarkParse).use(remarkGfm).use(remarkRehype).use(rehypeSlug).use(rehypeAutolinkHeadings, { behavior: "wrap" }).use(collectHeadings(headings)).use(rehypeSanitize, MARKDOWN_SANITIZE_SCHEMA).use(rehypeStringify).process(content);
  return {
    markup: result.toString(),
    headings
  };
}

// content-collections.ts
var disclosures = defineCollection({
  name: "disclosures",
  directory: "src/contents/disclosure",
  include: "*.md",
  schema: z.object({
    title: z.string(),
    date: z.string(),
    description: z.string().optional(),
    seoTitle: z.string().optional(),
    seoDescription: z.string().optional(),
    content: z.string()
  }),
  transform: async (doc) => {
    const result = await renderMarkdown(doc.content);
    return {
      ...doc,
      html: result.markup,
      headings: result.headings,
      slug: doc._meta.path
    };
  }
});
var content_collections_default = defineConfig({
  content: [disclosures]
});
export {
  content_collections_default as default
};
