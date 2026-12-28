const CACHE_NAME = "ansoo-v18";

self.addEventListener("install", (event) => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

// 앱이 꺼져 있을 때도 휴대폰 상단 알림 표시
self.addEventListener("push", (event) => {
  let data = {
    title: "🚨 [안수] 새 안전 신고 접수",
    body: "새로운 안전 신고가 등록되었습니다.",
    query: ""
  };

  if (event.data) {
    try {
      data = { ...data, ...event.data.json() };
    } catch (_) {
      data.body = event.data.text();
    }
  }

  const safeQuery = typeof data.query === "string" && data.query.startsWith("?") ? data.query : "";

  event.waitUntil(
    self.registration.showNotification(data.title, {
      body: data.body,
      icon: "./icon-192.png?v=2",
      badge: "./icon-192.png?v=2",
      vibrate: [200, 100, 200],
      data: { query: safeQuery }
    })
  );
});

// 상단 알림을 눌렀을 때 현재 앱의 실제 작동 주소로 안전하게 열기 (404 원천 차단)
self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const baseScope = self.registration.scope;
  const query = (event.notification.data && event.notification.data.query) || "";
  const targetUrl = query ? new URL(query, baseScope).href : baseScope;

  event.waitUntil(
    clients.matchAll({ type: "window", includeUncontrolled: true }).then((windowClients) => {
      for (const client of windowClients) {
        if (client.url.startsWith(baseScope) && "focus" in client) {
          if (query) {
            client.postMessage({ type: "ANSU_OPEN_QUERY", query });
          }
          return client.focus();
        }
      }
      if (clients.openWindow) return clients.openWindow(targetUrl);
    })
  );
});
