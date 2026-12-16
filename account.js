// ล็อกอินด้วย Google และเก็บเซฟบนบัญชี เกมเรียกผ่าน scripts/web_account.gd
// ค่าใน CONFIG ไม่ใช่ความลับ Firebase ให้ใส่ในหน้าเว็บได้ สิทธิ์จริงอยู่ที่ web/firestore.rules
const account = (function () {
	const CONFIG = {
		apiKey: "AIzaSyDbutU0stmQ8LHp5Xh0L2q5AigxLm_6P-c",
		authDomain: "petgame-6bd10.firebaseapp.com",
		projectId: "petgame-6bd10",
		appId: "1:240650356645:web:3e7fb058fd554bc827ca4c",
	};
	const SDK = "https://www.gstatic.com/firebasejs/13.5.1/firebase-";

	let tell = () => {};
	let sdk = null;
	let loading = false;
	// การส่งที่ยังค้างอยู่ ต้องรอให้จบก่อนลบบัญชี
	let pushing = Promise.resolve();

	function send(kind, data) { tell(kind, JSON.stringify(data || {})); }

	function explain(err) {
		console.warn(err);
		const code = String((err && err.code) || "");
		if (code.includes("popup-closed") || code.includes("cancelled-popup")) return "closed";
		if (code.includes("popup-blocked")) return "blocked";
		if (code.includes("user-mismatch")) return "mismatch";
		if (!navigator.onLine || code.includes("network") || code.includes("unavailable") || err instanceof TypeError) return "offline";
		return "other";
	}

	async function attempt(work) {
		try {
			await work();
		} catch (err) {
			send("error", { what: explain(err) });
		}
	}

	// Google ไม่ให้ล็อกอินในเบราว์เซอร์ที่ฝังอยู่ในแอปอื่น
	function embedded() { return /Instagram|FBAN|FBAV|FB_IAB|Line\/|MicroMessenger|TikTok|musical_ly|; wv\)/i.test(navigator.userAgent); }

	async function load() {
		if (sdk || loading) return;
		loading = true;
		try {
			const [app, auth, store] = await Promise.all(["app", "auth", "firestore-lite"].map((part) => import(SDK + part + ".js")));
			const main = app.initializeApp(CONFIG);
			sdk = { auth, store, gate: auth.getAuth(main), db: store.getFirestore(main) };
			sdk.gate.languageCode = "th";
			auth.onAuthStateChanged(sdk.gate, (user) => {
				if (user) send("user", { uid: user.uid, name: (user.displayName || "").split(" ")[0].slice(0, 16) });
				else send("ready");
			});
		} finally {
			loading = false;
		}
	}

	function place() { return sdk.store.doc(sdk.db, "saves", sdk.gate.currentUser.uid); }

	function google(options) {
		const provider = new sdk.auth.GoogleAuthProvider();
		provider.setCustomParameters(options);
		return provider;
	}

	// หน้าต่าง Google ต้องเปิดทันทีในการแตะ ไม่งั้น Safari บังไว้
	document.getElementById("login").addEventListener("click", () => {
		if (!sdk) return;
		const opened = sdk.auth.signInWithPopup(sdk.gate, google({ prompt: "select_account" }));
		send("signing");
		attempt(() => opened);
	});

	// ให้ยืนยันกับ Google อีกครั้งก่อนลบ กันคนอื่นที่ยืมเครื่องมากดลบ และ Firebase ก็บังคับ
	document.getElementById("erase").addEventListener("click", () => {
		const user = sdk && sdk.gate.currentUser;
		if (!user) return;
		const opened = sdk.auth.reauthenticateWithPopup(user, google({ login_hint: user.email || "" }));
		send("erasing");
		attempt(async () => {
			await opened;
			await pushing;
			await sdk.store.deleteDoc(place());
			// เน็ตสะดุดตรงนี้จะเหลือชื่อกับอีเมลค้างไว้ จึงลองซ้ำ
			for (let left = 3; ; left--) {
				try {
					await sdk.auth.deleteUser(user);
					break;
				} catch (err) {
					if (left === 0) throw err;
					await new Promise((done) => setTimeout(done, 1500));
				}
			}
			send("erased");
		});
	});

	document.addEventListener("visibilitychange", () => send(document.hidden ? "hidden" : "shown"));

	return {
		ready: CONFIG !== null,
		listen(callback) { tell = callback; },
		start() {
			if (embedded()) send("error", { what: "embedded" });
			else attempt(load);
		},
		cover(id, x, y, w, h) {
			const c = document.getElementById("canvas").getBoundingClientRect();
			document.getElementById(id).style.cssText = `display:block;left:${c.left + x * c.width}px;top:${c.top + y * c.height}px;width:${w * c.width}px;height:${h * c.height}px`;
		},
		uncover(id) { document.getElementById(id).style.display = "none"; },
		fetch() {
			attempt(async () => {
				const found = await sdk.store.getDoc(place());
				const d = found.exists() ? found.data() : { rev: 0 };
				send("save", { rev: d.rev, save: d.save || "", by: d.by || "" });
			});
		},
		push(rev, save, by, old) {
			pushing = attempt(async () => {
				let clash = null;
				await sdk.store.runTransaction(sdk.db, async (step) => {
					const found = await step.get(place());
					const d = found.exists() ? found.data() : { rev: 0 };
					clash = d.rev === rev ? null : { rev: d.rev, save: d.save || "", by: d.by || "" };
					if (clash) return;
					step.set(place(), { rev: rev + 1, save, by, old: old || d.old || "", at: sdk.store.serverTimestamp() });
				});
				if (clash) send("conflict", clash);
				else send("pushed", { rev: rev + 1 });
			});
		},
		leave() { attempt(() => sdk.auth.signOut(sdk.gate)); },
	};
}());
window.account = account;
