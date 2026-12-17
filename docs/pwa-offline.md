# Install, offline and share preview (cp3)

## What is cached

`public/sw.js` (registered in production builds only) keeps two things:

- the app shell: the last page the browser got from the network, used when the network is gone;
- our own hashed files under `/assets/`.

It never caches the Google map, any other site's files, or the visitor's location. Page loads go to the network first, so a new deploy shows up on the next online visit.

When the app cannot reach the server, a notice reads "Offline: saved copy from <date>". The date is the last time the app opened online (kept in the browser, no personal data). While the places are bundled sample data this is the only staleness cue; **when data moves to Supabase (cp4), revisit what is cached and keep this label.**

## Remove a bad worker

If a faulty worker ever ships, publish a `sw.js` that deletes its caches and unregisters itself:

```js
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) =>
  e.waitUntil(
    caches.keys().then((ks) => Promise.all(ks.map((k) => caches.delete(k))))
      .then(() => self.registration.unregister()),
  ),
);
```

Browsers re-check `sw.js` on every visit, so visitors recover on their next online open. Bump `CACHE` in `sw.js` to clear old files without removing the worker.

## Share preview

Name, tagline and image come from the head in `src/routes/__root.tsx`. Chat apps need an absolute image address, so set `VITE_SITE_URL` (for example `https://halalmap.example`, no trailing slash) in the host's build settings once the domain exists. Kakao caches previews: after the first share, refresh it in Kakao's sharing debugger.

The icons and share image in `public/` are placeholders (a dome on emerald); replace them with the real branding.
