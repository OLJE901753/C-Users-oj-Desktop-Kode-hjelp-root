/* global self, caches, fetch */
const CACHE_NAME = 'hitec-shell-v1';
const SHELL = [
  '/', '/manifest.json'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(SHELL))
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k))))
  );
});

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  if (url.origin === self.location.origin) {
    event.respondWith(
      caches.match(event.request).then((resp) => resp || fetch(event.request))
    );
  }
});

// Background Sync for uploads
self.addEventListener('sync', (event) => {
  if (event.tag === 'hitec-upload-queue') {
    event.waitUntil(handleUploadQueue());
  }
});

async function handleUploadQueue() {
  // Placeholder: integrate with IndexedDB queue
  return true;
}


