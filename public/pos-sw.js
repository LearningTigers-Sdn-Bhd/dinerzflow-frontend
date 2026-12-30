// Lets the offline sales page of the till open without internet. The page asks for it with a message, so
// what is saved always matches the version that is live. Everything else goes to the network as usual.
const CACHE = "pos-offline";
const NAVIGATION_TIMEOUT = 10_000;

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) =>
	event.waitUntil(self.clients.claim()),
);

async function save(url) {
	const page = await fetch(url, { cache: "no-store" });
	if (!page.ok || page.redirected) return;
	const cache = await caches.open(CACHE);
	const html = await page.clone().text();

	const found = new Set(html.match(/\/assets\/[^"'\\\s)]+\.(?:js|css)/g));
	// Added to while it runs, so the imports of imports are saved too.
	for (const path of found) {
		let asset = await cache.match(path);
		if (!asset) {
			asset = await fetch(path);
			if (!asset.ok) return;
			await cache.put(path, asset.clone());
		}
		if (!path.endsWith(".js")) continue;
		const code = await asset.text();
		for (const [, file] of code.matchAll(
			/(?:from|import)\s*["']\.\/([^"']+\.js)["']/g,
		)) {
			found.add(`/assets/${file}`);
		}
	}

	// Last, so a saved page always has all of its files.
	await cache.put(url, page);
	for (const request of await cache.keys()) {
		const { pathname } = new URL(request.url);
		if (pathname.startsWith("/assets/") && !found.has(pathname)) {
			await cache.delete(request);
		}
	}
}

self.addEventListener("message", (event) => {
	if (event.data?.type !== "save-offline-page") return;
	const { origin, pathname } = new URL(event.data.url, self.location.origin);
	if (
		origin !== self.location.origin ||
		!pathname.startsWith("/pos/offline/")
	) {
		return;
	}
	// Tried again the next time the till opens.
	event.waitUntil(save(pathname).catch(() => undefined));
});

async function navigate(request) {
	const { pathname } = new URL(request.url);
	try {
		const response = await Promise.race([
			fetch(request),
			new Promise((_, reject) =>
				setTimeout(() => reject(new Error("timeout")), NAVIGATION_TIMEOUT),
			),
		]);
		if (response.status < 500) return response;
		return (await offlinePage(pathname)) ?? response;
	} catch (error) {
		const page = await offlinePage(pathname);
		if (page) return page;
		throw error;
	}
}

async function offlinePage(pathname) {
	const cache = await caches.open(CACHE);
	const saved = await cache.match(pathname);
	if (saved) return saved;

	const pages = (await cache.keys())
		.map((request) => new URL(request.url).pathname)
		.filter((path) => path.startsWith("/pos/offline/"));
	const [, , restaurant] = pathname.split("/");
	const page =
		pages.find((path) => path === `/pos/offline/${restaurant}`) ??
		(restaurant ? undefined : pages.at(-1));
	return page && Response.redirect(page);
}

self.addEventListener("fetch", (event) => {
	const { request } = event;
	const url = new URL(request.url);
	if (request.method !== "GET" || url.origin !== self.location.origin) return;
	if (request.mode === "navigate") {
		event.respondWith(navigate(request));
	} else if (url.pathname.startsWith("/assets/")) {
		event.respondWith(
			caches.match(request).then((saved) => saved ?? fetch(request)),
		);
	}
});
