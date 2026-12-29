/**
 * The travel map is gone. Browsers that opened it still have this service
 * worker, so this version clears its map cache and removes itself.
 * A missing file would leave the old worker installed.
 */
self.addEventListener('install', () => self.skipWaiting());

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys.filter((k) => k.startsWith('openfreemap-')).map((k) => caches.delete(k)),
      );
      await self.registration.unregister();
    })(),
  );
});
