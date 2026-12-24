// พาน้องจาก Safari ไปแอปบนหน้าโฮมของ iPhone/iPad
// แอปบนหน้าโฮมเก็บข้อมูลแยกจาก Safari สิ่งเดียวที่ iPhone (iOS 17.2 ขึ้นไป) ก๊อปไปให้ตอนกด "เพิ่มไปยังหน้าจอโฮม" คือคุกกี้
// ใน Safari จึงเก็บเซฟสำเนาไว้ในคุกกี้ทุกไม่กี่วินาที แอปบนหน้าโฮมเปิดครั้งแรกแล้วยังไม่มีเซฟ ก็เอาจากคุกกี้มาใส่ก่อนเกมเริ่ม
// คุกกี้ผูกกับหน้าเปล่า carry.html ที่เกมไม่เคยโหลดตอนเล่นปกติ จึงไม่ถูกส่งไปไหน แอปบนหน้าโฮมโหลดหน้านั้นในกรอบที่มองไม่เห็นครั้งเดียวเพื่ออ่าน
// Android แอปบนหน้าโฮมใช้ที่เก็บเดียวกับ Chrome อยู่แล้ว ไม่ต้องทำอะไร
const carry = (function () {
	const FILE = "/userfs/godot/app_userdata/PetGame/save.json";
	const FOLDERS = ["/userfs", "/userfs/godot", "/userfs/godot/app_userdata", "/userfs/godot/app_userdata/PetGame"];
	const PAGE = location.pathname.replace(/[^/]*$/, "") + "carry.html";
	const NAME = "tiny-exotics-carry";
	const DONE = "tiny-exotics-carried";
	const PIECE = 3000;
	const MOST = 16;
	const test = localStorage.getItem("tiny-exotics-carry-test");
	const apple = /iPhone|iPad/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1) || !!test;
	const home = test ? test === "home" : navigator.standalone === true || matchMedia("(display-mode: standalone)").matches;
	let last = "";
	// รอนานเกินไป เกมเริ่มไปแล้ว ห้ามเขียนเซฟใต้เกมที่กำลังเล่น เปิดครั้งหน้าค่อยลองใหม่
	let tooLate = false;

	// เปิดฐานข้อมูลเดียวกับที่เกมใช้ (IDBFS ของ Emscripten รุ่น 21) ยังไม่มีก็สร้างแบบเดียวกัน
	function database() {
		return new Promise((ok, no) => {
			const q = indexedDB.open("/userfs", 21);
			q.onupgradeneeded = () => {
				const store = q.result.objectStoreNames.contains("FILE_DATA") ? q.transaction.objectStore("FILE_DATA") : q.result.createObjectStore("FILE_DATA");
				if (!store.indexNames.contains("timestamp")) store.createIndex("timestamp", "timestamp", { unique: false });
			};
			q.onsuccess = () => ok(q.result);
			q.onerror = () => no(q.error);
		});
	}

	async function stored() {
		const db = await database();
		try {
			return await new Promise((ok, no) => {
				const r = db.transaction("FILE_DATA", "readonly").objectStore("FILE_DATA").get(FILE);
				r.onsuccess = () => ok(r.result);
				r.onerror = () => no(r.error);
			});
		} finally {
			db.close();
		}
	}

	async function store(bytes) {
		const db = await database();
		try {
			await new Promise((ok, no) => {
				const t = db.transaction("FILE_DATA", "readwrite");
				const files = t.objectStore("FILE_DATA");
				const now = new Date();
				for (const folder of FOLDERS) files.put({ timestamp: now, mode: 16893 }, folder);
				files.put({ timestamp: now, mode: 33206, contents: bytes }, FILE);
				t.oncomplete = ok;
				t.onerror = () => no(t.error);
			});
		} finally {
			db.close();
		}
	}

	async function squeeze(bytes, way) {
		if (!("CompressionStream" in window)) return way === "pack" ? null : bytes;
		const stream = new Blob([bytes]).stream().pipeThrough(way === "pack" ? new CompressionStream("deflate-raw") : new DecompressionStream("deflate-raw"));
		return new Uint8Array(await new Response(stream).arrayBuffer());
	}

	function text(bytes) {
		let s = "";
		for (const b of bytes) s += String.fromCharCode(b);
		return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
	}

	function bytes(s) {
		const raw = atob(s.replace(/-/g, "+").replace(/_/g, "/"));
		return Uint8Array.from(raw, (c) => c.charCodeAt(0));
	}

	function bake(name, value, seconds) {
		document.cookie = `${name}=${value}; path=${PAGE}; max-age=${seconds}; secure; samesite=strict`;
	}

	// คุกกี้ที่ผูกกับ carry.html อ่านได้จากหน้านั้นเท่านั้น
	function crumbs() {
		return new Promise((ok) => {
			const frame = document.createElement("iframe");
			frame.style.display = "none";
			frame.src = PAGE;
			const done = () => {
				let all = "";
				try { all = frame.contentDocument.cookie; } catch (err) { console.warn("carry read", err); }
				frame.remove();
				const found = {};
				for (const pair of all.split("; ")) {
					const at = pair.indexOf("=");
					if (pair.startsWith(NAME)) found[pair.slice(0, at)] = pair.slice(at + 1);
				}
				ok(found);
			};
			frame.onload = done;
			frame.onerror = done;
			document.body.appendChild(frame);
		});
	}

	// ใน Safari: เซฟเปลี่ยนเมื่อไรก็เก็บสำเนาใหม่
	async function keep() {
		try {
			const file = await stored();
			if (!file || !file.contents) return;
			const stamp = String(new Date(file.timestamp).getTime());
			if (stamp === last) return;
			const packed = await squeeze(file.contents, "pack");
			const value = packed ? "z" + text(packed) : "r" + text(file.contents);
			const count = Math.ceil(value.length / PIECE);
			if (count > MOST) return;
			// iPhone เก็บคุกกี้ที่สคริปต์ตั้งได้ไม่เกิน 7 วัน เล่นใน Safari เมื่อไรก็ต่ออายุ
			for (let i = 0; i < MOST; i++) {
				if (i < count) bake(NAME + i, value.slice(i * PIECE, (i + 1) * PIECE), 7 * 86400);
				else bake(NAME + i, "", 0);
			}
			bake(NAME, count, 7 * 86400);
			last = stamp;
		} catch (err) {
			console.warn("carry keep", err);
		}
	}

	// แอปบนหน้าโฮมเปิดครั้งแรก: ยังไม่มีเซฟแต่มีสำเนาจาก Safari ก็เอามาใส่
	async function bring() {
		if (localStorage.getItem(DONE)) return false;
		const found = await crumbs();
		const count = Number(found[NAME] || 0);
		if (!count || tooLate) return false;
		localStorage.setItem(DONE, "1");
		const file = await stored();
		if (file && file.contents) return false;
		let value = "";
		for (let i = 0; i < count; i++) value += found[NAME + i] || "";
		if (value.length < 2) return false;
		const data = value[0] === "z" ? await squeeze(bytes(value.slice(1)), "unpack") : bytes(value.slice(1));
		JSON.parse(new TextDecoder().decode(data));
		if (tooLate) {
			localStorage.removeItem(DONE);
			return false;
		}
		await store(data);
		for (let i = 0; i <= count; i++) bake(NAME + (i < count ? i : ""), "", 0);
		return true;
	}

	return {
		// shell.html รอตัวนี้ก่อนเริ่มเกม ไม่ว่าจะสำเร็จหรือไม่ เกมก็เริ่มต่อ
		ready() {
			if (!apple || !("indexedDB" in window)) return Promise.resolve(false);
			if (!home) {
				keep();
				setInterval(() => { if (!document.hidden) keep(); }, 10000);
				addEventListener("pagehide", keep);
				document.addEventListener("visibilitychange", keep);
				return Promise.resolve(false);
			}
			const late = new Promise((ok) => setTimeout(() => { tooLate = true; ok(false); }, 4000));
			return Promise.race([bring().catch((err) => { console.warn("carry bring", err); return false; }), late]);
		},
		keep,
	};
}());
