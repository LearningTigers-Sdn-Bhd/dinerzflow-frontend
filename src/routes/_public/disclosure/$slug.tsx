import { createFileRoute, notFound } from "@tanstack/react-router";
import { allDisclosures } from "content-collections";
import {
	DisclosureBody,
	DisclosureHeader,
	DisclosureToc,
} from "@/features/public/disclosure";

export const Route = createFileRoute("/_public/disclosure/$slug")({
	loader: async ({ params }) => {
		const disclosures = allDisclosures ?? [];
		const disclosure = disclosures.find((d) => d.slug === params.slug);
		if (!disclosure) {
			throw notFound();
		}
		return { disclosure };
	},
	head: ({ loaderData, params }) => {
		const disclosure = loaderData?.disclosure;
		const title =
			disclosure?.seoTitle ?? disclosure?.title ?? "Legal Disclosure";
		const description =
			disclosure?.seoDescription ??
			disclosure?.description ??
			`Read the ${disclosure?.title?.toLowerCase() ?? "legal disclosure"} for DinerzFlow.`;
		const canonicalUrl = `https://dinerzflow.com/disclosure/${params.slug}`;

		return {
			meta: [
				{ title: `${title} | DinerzFlow` },
				{ name: "description", content: description },
				{ property: "og:title", content: `${title} | DinerzFlow` },
				{ property: "og:description", content: description },
				{ property: "og:type", content: "article" },
				{ property: "og:url", content: canonicalUrl },
				{ name: "twitter:title", content: `${title} | DinerzFlow` },
				{ name: "twitter:description", content: description },
			],
			links: [{ rel: "canonical", href: canonicalUrl }],
			scripts: disclosure
				? [
						{
							type: "application/ld+json",
							children: JSON.stringify({
								"@context": "https://schema.org",
								"@type": "WebPage",
								name: title,
								description,
								url: canonicalUrl,
								dateModified: disclosure.date,
								isPartOf: {
									"@type": "WebSite",
									name: "DinerzFlow",
									url: "https://dinerzflow.com",
								},
							}),
						},
					]
				: [],
		};
	},
	component: RouteComponent,
});

function RouteComponent() {
	const { disclosure } = Route.useLoaderData();
	const tocHeadings =
		disclosure.headings?.filter(
			(heading) => heading.id && heading.level >= 2 && heading.level <= 3,
		) ?? [];
	const hasToc = tocHeadings.length > 0;

	return (
		<div className="mx-auto max-w-7xl px-6 py-12 sm:py-32">
			<div className="grid grid-cols-1 gap-16 lg:grid-cols-12 lg:gap-24">
				{hasToc ? (
					<div className="hidden lg:sticky lg:top-24 lg:col-span-4 lg:block lg:self-start">
						<DisclosureToc headings={tocHeadings} />
					</div>
				) : null}

				<div
					className={`min-w-0 ${hasToc ? "lg:col-span-8" : "lg:col-span-12"}`}
				>
					{/* On mobile, DisclosureToc will render its sticky button here */}
					{hasToc && (
						<div className="lg:hidden">
							<DisclosureToc headings={tocHeadings} />
						</div>
					)}
					<DisclosureHeader
						title={disclosure.title}
						date={disclosure.date}
						description={disclosure.description}
					/>
					<DisclosureBody html={disclosure.html} variant="landing" />
				</div>
			</div>
		</div>
	);
}
