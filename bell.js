// รับข้อความจากน้องแม้ปิดเกมอยู่ (service worker)  ตัวส่งคือ web/bellboy/Code.gs
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));

// ต้องแสดงข้อความทุกครั้งที่ได้รับ ไม่งั้นเบราว์เซอร์จะเลิกส่งให้
self.addEventListener("push", (event) => {
	let note = {};
	try {
		note = event.data.json().notification || {};
	} catch (err) {
		console.warn(err);
	}
	event.waitUntil(self.registration.showNotification(note.title || "น้องคิดถึงแล้วน้า", {
		body: note.body || "แวะมาหาหน่อยนะ",
		icon: "icon-192.png",
		badge: "badge.png",
		// ข้อความใหม่แทนที่ข้อความเก่า ไม่กองรวมกัน
		tag: "pet",
	}));
});

self.addEventListener("notificationclick", (event) => {
	event.notification.close();
	event.waitUntil((async () => {
		const pages = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
		const game = pages.find((page) => page.url.startsWith(self.registration.scope) && !page.url.includes("privacy"));
		return game ? game.focus() : self.clients.openWindow("./");
	})());
});
