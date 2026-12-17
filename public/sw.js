// Offline support: the app shell and our own hashed assets only. Never the map, never location.
// shortcut: old hashed assets stay in the cache after a deploy; bump CACHE to clear them when it grows.
const CACHE = "halalmap-v1";
const SHELL = "/__shell";

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) =>
	e.waitUntil(
		caches
			.keys()
			.then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
			.then(() => self.clients.claim()),
	),
);

self.addEventListener("fetch", (e) => {
	const req = e.request;
	const url = new URL(req.url);
	if (req.method !== "GET" || url.origin !== location.origin) return;

	// Pages: network first so a new deploy shows up; the cached shell is the offline fallback.
	if (req.mode === "navigate") {
		e.respondWith(
			fetch(req)
				.then((res) => {
					if (res.ok) {
						const copy = res.clone();
						caches.open(CACHE).then((c) => c.put(SHELL, copy));
					}
					return res;
				})
				.catch(() => caches.match(SHELL).then((r) => r || Response.error())),
		);
		return;
	}

	// Hashed build files never change, so cache first.
	if (url.pathname.startsWith("/assets/")) {
		e.respondWith(
			caches.match(req).then(
				(hit) =>
					hit ||
					fetch(req).then((res) => {
						if (res.ok) {
							const copy = res.clone();
							caches.open(CACHE).then((c) => c.put(req, copy));
						}
						return res;
					}),
			),
		);
	}
});
