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
	const button = document.getElementById("login");

	function send(kind, data) { tell(kind, JSON.stringify(data || {})); }

	function explain(err) {
		console.warn(err);
		const code = String((err && err.code) || "");
		if (code.includes("popup-closed") || code.includes("cancelled-popup")) return "closed";
		if (code.includes("popup-blocked")) return "blocked";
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

	// ต้องเรียก signInWithPopup ทันทีในการแตะ ไม่งั้น Safari บังหน้าต่าง
	button.addEventListener("click", () => {
		if (!sdk) return;
		const google = new sdk.auth.GoogleAuthProvider();
		google.setCustomParameters({ prompt: "select_account" });
		const opened = sdk.auth.signInWithPopup(sdk.gate, google);
		send("signing");
		attempt(() => opened);
	});

	document.addEventListener("visibilitychange", () => send(document.hidden ? "hidden" : "shown"));

	return {
		ready: CONFIG !== null,
		listen(callback) { tell = callback; },
		start() {
			if (embedded()) send("error", { what: "embedded" });
			else attempt(load);
		},
		cover(x, y, w, h) {
			const c = document.getElementById("canvas").getBoundingClientRect();
			button.style.cssText = `display:block;left:${c.left + x * c.width}px;top:${c.top + y * c.height}px;width:${w * c.width}px;height:${h * c.height}px`;
		},
		uncover() { button.style.display = "none"; },
		fetch() {
			attempt(async () => {
				const found = await sdk.store.getDoc(place());
				const d = found.exists() ? found.data() : { rev: 0 };
				send("save", { rev: d.rev, save: d.save || "", by: d.by || "" });
			});
		},
		push(rev, save, by, old) {
			attempt(async () => {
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
