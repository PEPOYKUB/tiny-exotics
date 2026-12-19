// นับคนเล่นวันละครั้งต่อเบราว์เซอร์ และนับว่านาทีนี้มีกี่เครื่องเปิดเล่นอยู่ ส่งแค่ "บวกหนึ่ง" ไม่มีชื่อหรือเลขประจำตัว
// ดูผลที่แดชบอร์ด (โฟลเดอร์ dashboard) หรือ players.ps1  ตอนทดสอบเว็บจริงใส่ tiny-exotics-quiet ใน localStorage จะได้ไม่ถูกนับ
const countPlay = (function () {
	const HOME = "pepoykub.github.io";
	const BOX = "https://petgame-6bd10-default-rtdb.asia-southeast1.firebasedatabase.app";
	const COUNTED = "tiny-exotics-counted";
	const QUIET = "tiny-exotics-quiet";
	const plus = (n) => ({ ".sv": { increment: n } });

	function send(method, path, body) {
		return fetch(`${BOX}/${path}.json?print=silent`, {
			method, credentials: "omit", referrerPolicy: "no-referrer", keepalive: true, body: JSON.stringify(body),
		}).catch(() => null);
	}

	async function countDay() {
		// วันตามเวลาไทย กฎในฐานข้อมูลรับเฉพาะวันนี้
		const today = String(Math.floor((Date.now() + 25200000) / 86400000));
		const last = localStorage.getItem(COUNTED);
		if (last === today) return;
		localStorage.setItem(COUNTED, today);
		const answer = await send("PATCH", `days/${today}`, { all: plus(1), new: plus(last === null ? 1 : 0) });
		if (answer && answer.ok) return;
		// ยังไม่ได้นับ ไว้ลองใหม่ตอนเปิดเกมครั้งหน้า
		if (last === null) localStorage.removeItem(COUNTED);
		else localStorage.setItem(COUNTED, last);
	}

	// แต่ละเครื่องสุ่มวินาทีของตัวเอง จะได้ไม่ส่งพร้อมกันหมด และไม่ชิดขอบนาทีเผื่อนาฬิกาเดินไม่ตรง
	const SECOND = 5000 + Math.random() * 50000;
	let sent = 0;

	function beat() {
		const minute = Math.floor(Date.now() / 60000);
		if (document.hidden || minute === sent) return;
		sent = minute;
		send("PUT", `live/${minute}`, plus(1));
	}

	function keepBeating() {
		beat();
		const now = Date.now();
		setTimeout(keepBeating, (Math.floor(now / 60000) + 1) * 60000 + SECOND - now);
	}

	return function () {
		if (location.hostname !== HOME || window.top !== window.self) return;
		try {
			if (localStorage.getItem(QUIET)) return;
			countDay().catch(() => {});
			keepBeating();
			document.addEventListener("visibilitychange", beat);
		} catch (e) {
			// เบราว์เซอร์ไม่ให้จำ ก็ไม่นับ เกมต้องเล่นได้เหมือนเดิม
		}
	};
}());