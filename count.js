// นับคนเล่นวันละครั้งต่อเบราว์เซอร์ ส่งแค่ "บวกหนึ่ง" ไม่มีชื่อหรือเลขประจำตัว  ดูผลด้วย players.ps1
const countPlay = (function () {
	const HOME = "pepoykub.github.io";
	const BOX = "https://petgame-6bd10-default-rtdb.asia-southeast1.firebasedatabase.app";
	const COUNTED = "tiny-exotics-counted";

	return async function () {
		if (location.hostname !== HOME || window.top !== window.self) return;
		try {
			// วันตามเวลาไทย กฎในฐานข้อมูลรับเฉพาะวันนี้
			const today = String(Math.floor((Date.now() + 25200000) / 86400000));
			const last = localStorage.getItem(COUNTED);
			if (last === today) return;
			localStorage.setItem(COUNTED, today);
			const plus = (n) => ({ ".sv": { increment: n } });
			const answer = await fetch(`${BOX}/days/${today}.json?print=silent`, {
				method: "PATCH", credentials: "omit", referrerPolicy: "no-referrer", keepalive: true,
				body: JSON.stringify({ all: plus(1), new: plus(last === null ? 1 : 0) }),
			}).catch(() => null);
			if (answer && answer.ok) return;
			// ยังไม่ได้นับ ไว้ลองใหม่ตอนเปิดเกมครั้งหน้า
			if (last === null) localStorage.removeItem(COUNTED);
			else localStorage.setItem(COUNTED, last);
		} catch (e) {
			// เบราว์เซอร์ไม่ให้จำ ก็ไม่นับ เกมต้องเล่นได้เหมือนเดิม
		}
	};
}());