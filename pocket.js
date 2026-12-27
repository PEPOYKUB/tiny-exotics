// สำเนาเซฟอีกชุดในเครื่องเดียวกัน (localStorage) เกมเรียกผ่าน scripts/game.gd และ account.gd
// ที่เก็บหลักของเกม (IndexedDB) บางครั้งเปิดไม่ขึ้น หรือหน้าถูกปิดก่อนเขียนเสร็จ ผู้เล่นเลยเจอบ้านว่าง (แจ้ง 27 ธ.ค. 2026)
// ชุดนี้เขียนเสร็จทันทีแม้หน้าถูกซ่อน เกมเปิดแล้วใช้ชุดที่ใหม่กว่า
window.pocket = (function () {
	const NAME = "tiny-exotics-pocket-";
	const ALL = ["save", "link"];
	let off = false;

	// ขอให้เบราว์เซอร์อย่าลบของเกมนี้ตอนเครื่องเต็ม  Firefox เด้งถามผู้เล่น จึงไม่ขอ
	addEventListener("pointerdown", () => {
		if (!/Firefox/.test(navigator.userAgent) && navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
	}, { once: true, capture: true });

	return {
		keep(name, text) {
			// อีกแท็บเขียนใหม่กว่าแล้ว ห้ามทับ (tabs.js)
			if (off || (window.tabGuard && tabGuard.stale())) return;
			try {
				localStorage.setItem(NAME + name, text);
				if (window.tabGuard) tabGuard.mark();
			} catch (err) {
				// เต็มหรือไม่ให้เขียน ทิ้งทั้งชุด ของเก่าครึ่งใหม่ครึ่งอันตรายกว่าไม่มี
				console.warn("pocket", err);
				off = true;
				try { ALL.forEach((one) => localStorage.removeItem(NAME + one)); } catch (e) { /* อ่านก็ไม่ได้ */ }
			}
		},
		read(name) {
			try { return localStorage.getItem(NAME + name) || ""; } catch (err) { return ""; }
		},
	};
}());
