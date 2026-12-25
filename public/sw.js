// Getin service worker: shows reminders and opens the app when one is tapped. It caches nothing, so the site is always fresh.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));

self.addEventListener("push", (e) => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch { /* empty or foreign payload */ }
  e.waitUntil(self.registration.showNotification(d.title || "Getin", {
    body: d.body || "", tag: d.tag || "getin", icon: "/icon-192.png", badge: "/icon-192.png", data: { url: d.url || "/tasks" },
  }));
});

self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  const url = new URL((e.notification.data && e.notification.data.url) || "/tasks", self.location.origin).href;
  e.waitUntil((async () => {
    const open = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    for (const c of open) {
      try { await c.focus(); await c.navigate(url); return; } catch { /* try the next window */ }
    }
    await self.clients.openWindow(url);
  })());
});
