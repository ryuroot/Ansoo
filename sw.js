const CACHE_NAME = "ansoo-v8";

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
  const appUrl = self.registration.scope;
  let data = {
    title: "🚨 [안수] 새 안전 신고 접수",
    body: "새로운 안전 신고가 등록되었습니다."
  };

  if (event.data) {
    try {
      data = { ...data, ...event.data.json() };
    } catch (_) {
      data.body = event.data.text();
    }
  }

  event.waitUntil(
    self.registration.showNotification(data.title, {
      body: data.body,
      icon: "./icon-192.png?v=2",
      badge: "./icon-192.png?v=2",
      vibrate: [200, 100, 200],
      data: { url: appUrl }
    })
  );
});

// 상단 알림을 눌렀을 때 현재 앱의 실제 작동 주소(Ansoo)로 바로 열기
self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const targetUrl = self.registration.scope;

  event.waitUntil(
    clients.matchAll({ type: "window", includeUncontrolled: true }).then((windowClients) => {
      for (const client of windowClients) {
        if (client.url.startsWith(targetUrl) && "focus" in client) {
          return client.focus();
        }
      }
      if (clients.openWindow) return clients.openWindow(targetUrl);
    })
  );
});
