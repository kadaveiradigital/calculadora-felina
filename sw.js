"use strict";

// Red primero (los cambios de precio llegan solos); caché si no hay internet.
const CACHE = "calc-felina-v1";
const ARCHIVOS = [
  "./",
  "index.html",
  "manifest.webmanifest",
  "css/calculadora.css",
  "js/calculadora.js",
  "recursos/flatpickr/flatpickr.min.css",
  "recursos/flatpickr/flatpickr.min.js",
  "favicon.ico",
  "icons/icon-192.png",
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ARCHIVOS)));
  self.skipWaiting();
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((claves) =>
      Promise.all(claves.filter((k) => k.startsWith("calc-felina-") && k !== CACHE).map((k) => caches.delete(k))),
    ),
  );
  self.clients.claim();
});

self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;

  e.respondWith(
    fetch(e.request)
      .then((r) => {
        if (r.ok || r.type === "opaque") {
          const copia = r.clone();
          caches.open(CACHE).then((c) => c.put(e.request, copia));
        }
        return r;
      })
      .catch(() => caches.match(e.request).then((r) => r || Response.error())),
  );
});
