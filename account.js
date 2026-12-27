// ล็อกอินด้วย Google และเก็บเซฟบนบัญชี เกมเรียกผ่าน scripts/web_account.gd
// ค่าใน CONFIG ไม่ใช่ความลับ Firebase ให้ใส่ในหน้าเว็บได้ สิทธิ์จริงอยู่ที่ web/firestore.rules
const account = (function () {
	const CONFIG = {
		apiKey: "AIzaSyDbutU0stmQ8LHp5Xh0L2q5AigxLm_6P-c",
		authDomain: "petgame-6bd10.firebaseapp.com",
		projectId: "petgame-6bd10",
		appId: "1:240650356645:web:3e7fb058fd554bc827ca4c",
		messagingSenderId: "240650356645",
	};
	const SDK = "https://www.gstatic.com/firebasejs/13.5.1/firebase-";

	let tell = () => {};
	let sdk = null;
	let loading = false;
	// การส่งที่ยังค้างอยู่ ต้องรอให้จบก่อนลบบัญชี
	let pushing = Promise.resolve();
	// ชื่อของเครื่องนี้ และส่วนแจ้งเตือนซึ่งโหลดเมื่อใช้เท่านั้น
	let me = "";
	let post = null;
	let renewed = false;
	// เพิ่มทุกครั้งที่ปิดแจ้งเตือน การลงทะเบียนที่ค้างจากก่อนหน้าจะได้ไม่เปิดกลับมาเอง
	let silenced = 0;
	// บัญชีที่เปิดอยู่จดเครื่องนี้ไว้ในรายชื่อรับข้อความไหม และงานที่ยังไม่จบของรายชื่อกับตัวรับ
	let listed = false;
	let editing = Promise.resolve();
	let unhooking = Promise.resolve();
	// จำไว้ว่ากำลังลบบัญชีไหน ถ้าปิดแท็บกลางคันจะได้ลบต่อให้จบ
	const ERASING = "tiny-exotics-erasing";
	const SENT = "tiny-exotics-sent";
	// ใครล็อกอินอยู่ในแท็บนี้ และแท็บนี้เป็นคนสั่งให้ออกเองไหม
	let known = "";
	let asked = false;
	// เซฟบนบัญชีมีเครื่องรับแจ้งเตือนอยู่ไหม null คือยังไม่ได้ดู
	let ringers = null;
	const RENEWED = "tiny-exotics-renewed";
	// เบราว์เซอร์นี้เคยล็อกอินอยู่ จำแยกจากไฟล์ของเกม ไฟล์หายแล้วจะได้ยังตามน้องจากบัญชีกลับมา
	const MEMBER = "tiny-exotics-member";
	const NAGGED = "tiny-exotics-nagged";
	// แอปบนหน้าโฮม iPhone ได้น้องมาจาก Safari (carry.js) แต่การล็อกอินไม่ได้ตามมาด้วย ผู้เล่นนึกว่ายังล็อกอินอยู่
	const CARRIED = "tiny-exotics-carried";
	// ไอคอนเกมบนหน้าจอ iPhone เปิดหน้าต่าง Google แล้วไม่ได้คำตอบกลับ จึงเปลี่ยนทั้งหน้าไป Google แทน (dashboard/public/login.html)
	// เครื่องอื่นเริ่มใช้ทางนี้เมื่อหน้าต่างถูกบังหรือเงียบไป
	const AWAY = "https://petgame-6bd10.firebaseapp.com/login.html";
	const TRIP = "tiny-exotics-trip";
	const PATIENCE = 30000;
	// บนมือถือ Firebase ไม่ตอบจนกว่าจะโหลดหน้าช่วยเปิดหน้าต่างเสร็จ ถ้าเน็ตช้าหรือถูกบล็อก ปุ่มล็อกอินจะเทาได้เป็นนาที
	// เกินเวลานี้ให้กดได้เลยโดยไปทั้งหน้า ซึ่งไม่ต้องใช้หน้าช่วยนั้น และเครื่องนี้จะไม่รอมันอีก
	const PREPARE = 4000;
	const PLAIN = "tiny-exotics-plain";
	let detour = navigator.standalone === true || localStorage.getItem(PLAIN) === "1";
	// ใบยืนยันที่ Google ฝากกลับมา ใช้ครั้งเดียว
	let carried = comeBack();

	// กดย้อนกลับมาจากหน้า Google บางเบราว์เซอร์คืนเกมในสภาพเดิมที่กำลังรออยู่
	let away = "";
	addEventListener("pageshow", (event) => {
		if (event.persisted && away) send(away, { what: "closed" });
		away = "";
	});

	// ไป Google ทั้งหน้า  erase คือ uid ที่กำลังขอลบ
	function goAway(erase = "") {
		const kind = erase ? "erase_error" : "error";
		if (!navigator.onLine) return send(kind, { what: "offline" });
		away = kind;
		const state = [...crypto.getRandomValues(new Uint8Array(16))].map((b) => b.toString(16).padStart(2, "0")).join("");
		localStorage.setItem(TRIP, JSON.stringify({ state, erase, at: Date.now() }));
		location.href = `${AWAY}#${state}`;
	}

	// รับเฉพาะคำตอบของรอบที่เครื่องนี้เป็นคนเริ่มเอง ไม่งั้นลิงก์จากคนอื่นจะพาเข้าบัญชีของเขาได้
	function comeBack() {
		if (!location.hash.startsWith("#google=")) return null;
		const answer = new URLSearchParams(location.hash.slice(1));
		history.replaceState(null, "", location.pathname + location.search);
		const trip = JSON.parse(localStorage.getItem(TRIP) || "{}");
		localStorage.removeItem(TRIP);
		if (!trip.state || trip.state !== answer.get("state") || Date.now() - trip.at > 1800000) return null;
		return { token: answer.get("google"), why: answer.get("why") || "other", erase: trip.erase };
	}

	// หน้าต่าง Google บางครั้งไม่ตอบอะไรเลย รอพอแล้วให้กดใหม่ได้ ซึ่งครั้งหน้าจะไปทั้งหน้า
	function watch(opened, kind) {
		const late = setTimeout(() => {
			detour = true;
			send(kind, { what: "slow" });
		}, PATIENCE);
		const stop = () => clearTimeout(late);
		opened.then(stop, (err) => {
			stop();
			if (explain(err) === "blocked") detour = true;
		});
	}

	function send(kind, data) { tell(kind, JSON.stringify(data || {})); }

	function explain(err) {
		console.warn(err);
		const code = String((err && err.code) || "");
		if (code.includes("popup-closed") || code.includes("cancelled-popup")) return "closed";
		if (code.includes("popup-blocked")) return "blocked";
		if (code.includes("user-mismatch")) return "mismatch";
		if (code.includes("resource-exhausted") || code.includes("too-many-requests")) return "full";
		if (!navigator.onLine || code.includes("network") || code.includes("unavailable") || err instanceof TypeError) return "offline";
		return "other";
	}

	// failure แยกว่าอะไรพลาด การโหลดเซฟที่พลาดต้องไม่ไปยกเลิกการออกจากระบบที่กำลังทำอยู่
	async function attempt(work, failure = "error") {
		try {
			await work();
		} catch (err) {
			send(failure, { what: explain(err), code: String((err && err.code) || "").replace(/^auth\//, "").slice(0, 40) });
		}
	}

	// Google ไม่ให้ล็อกอินในเบราว์เซอร์ที่ฝังอยู่ในแอปอื่น
	// แอปบน iPhone ส่วนใหญ่ไม่บอกชื่อตัวเอง แต่เบราว์เซอร์จริงทุกตัวมีคำว่า Safari/ ส่วนเกมที่วางไว้บนหน้าจอโฮมก็ไม่มีคำนี้ จึงต้องแยกออก
	// คืน "" คือเบราว์เซอร์จริง "open" คือสั่งแอปให้เปิดข้างนอกได้ "copy" คือทำได้แค่คัดลอกลิงก์
	const LINE = /\bLine\//i.test(navigator.userAgent);
	function trapped() {
		const agent = navigator.userAgent;
		const home = navigator.standalone || matchMedia("(display-mode: standalone)").matches;
		const named = /Instagram|FBAN|FBAV|FB_IAB|\bLine\/|MicroMessenger|TikTok|musical_ly|Bytedance|\btrill_|; wv\)/i.test(agent);
		if (!named && (home || !/AppleWebKit/.test(agent) || /Safari\//.test(agent))) return "";
		return LINE || /Android/.test(agent) ? "open" : "copy";
	}

	async function copy(text) {
		try {
			await navigator.clipboard.writeText(text);
			return true;
		} catch (err) {
			// เบราว์เซอร์ในแอปบางตัวไม่ให้ใช้วิธีใหม่
			const box = document.createElement("textarea");
			box.value = text;
			box.style.cssText = "position:fixed;top:0;left:0;opacity:0;font-size:16px;user-select:text;-webkit-user-select:text";
			document.body.append(box);
			box.select();
			box.setSelectionRange(0, text.length);
			const done = document.execCommand("copy");
			box.remove();
			return done;
		}
	}

	// พาออกไปเบราว์เซอร์จริง ถ้าแอปไม่ยอมเปิดให้ ก็คัดลอกลิงก์ไว้ให้แทน
	document.getElementById("outside").addEventListener("click", async () => {
		const site = new URL("./", location.href);
		// คัดลอกไว้ก่อนเลย รอให้รู้ว่าเปิดไม่ได้แล้วค่อยทำ เบราว์เซอร์จะไม่ยอมแล้ว
		const copied = copy(site.href);
		const hand = async () => send((await copied) ? "copied" : "uncopied");
		if (trapped() !== "open") return hand();
		// LINE เปิดข้างนอกเองเมื่อลิงก์มีคำนี้ แอปอื่นบน Android รับคำสั่งแบบ intent
		location.href = LINE ? `${site.href}?openExternalBrowser=1`
			: `intent://${site.host}${site.pathname}#Intent;scheme=https;action=android.intent.action.VIEW;category=android.intent.category.BROWSABLE;end`;
		setTimeout(() => document.hidden || hand(), 1500);
	});

	// หลุดจากบัญชีโดยไม่ได้กดออกเอง ควรบอกไหม  วันละครั้งพอ
	function nag() {
		if (asked) return false;
		localStorage.removeItem(MEMBER);
		if (localStorage.getItem(CARRIED)) localStorage.setItem(CARRIED, "asked");
		const today = new Date().toDateString();
		if (localStorage.getItem(NAGGED) === today) return false;
		localStorage.setItem(NAGGED, today);
		return true;
	}

	// พอให้รู้ว่าเป็นบัญชีไหน คนที่มีหลายบัญชีจะได้ไม่ล็อกอินผิดอัน
	function hint(mail) {
		const [who, where] = String(mail || "").split("@");
		return where ? `${who.slice(0, 3)}...@${where}` : "";
	}

	async function load() {
		if (sdk || loading) return;
		loading = true;
		const late = setTimeout(() => {
			if (navigator.onLine) localStorage.setItem(PLAIN, "1");
			detour = true;
			send("late");
		}, PREPARE);
		try {
			const [app, auth, store] = await Promise.all(["app", "auth", "firestore-lite"].map((part) => import(SDK + part + ".js")));
			const main = app.initializeApp(CONFIG);
			// แบบไปทั้งหน้าไม่ใช้หน้าช่วยเปิดหน้าต่าง จึงพร้อมทันที
			const plain = detour || carried !== null;
			detour = plain;
			const gate = plain ? auth.initializeAuth(main, { persistence: [auth.indexedDBLocalPersistence, auth.browserLocalPersistence] }) : auth.getAuth(main);
			sdk = { auth, store, main, gate, db: store.getFirestore(main) };
			sdk.gate.languageCode = "th";
			const trip = carried;
			carried = null;
			const proof = trip && trip.token ? auth.GoogleAuthProvider.credential(trip.token) : null;
			if (proof && !trip.erase) await attempt(() => auth.signInWithCredential(sdk.gate, proof));
			else if (trip && !proof && !trip.erase) send("error", { what: trip.why });
			let erase = proof && trip.erase;
			auth.onAuthStateChanged(sdk.gate, (user) => {
				clearTimeout(late);
				const uid = user ? user.uid : "";
				// อีกแท็บออกจากระบบหรือเปลี่ยนคน โหลดใหม่ ไม่งั้นแท็บนี้จะเขียนน้องของคนเดิมกลับลงเครื่อง
				if (known && uid !== known && !asked) {
					location.reload();
					return;
				}
				known = uid;
				if (user) {
					localStorage.setItem(MEMBER, "1");
					send("user", { uid: user.uid, name: (user.displayName || "").split(" ")[0].slice(0, 16), mail: hint(user.email) });
				} else {
					if (asked) localStorage.removeItem(MEMBER);
					send("ready", { nag: nag() });
				}
				asked = false;
				if (erase && erase === uid) eraseWith(user, auth.reauthenticateWithCredential(user, proof));
				erase = "";
			});
		} catch (err) {
			clearTimeout(late);
			detour = true;
			send("late");
			if (!navigator.onLine) throw err;
			console.warn(err);
			send("error", { what: "slow" });
		} finally {
			loading = false;
		}
	}

	function place() { return sdk.store.doc(sdk.db, "saves", sdk.gate.currentUser.uid); }

	// การส่งแบบปกติคุยกันหลายรอบ หน้าถูกปิดกลางทางแล้วเซฟไม่ถึง (ผู้เล่นแจ้ง 27 ธ.ค. 2026)
	// จึงส่งคำขอเดียวที่เบราว์เซอร์ส่งต่อให้จนจบแม้ปิดหน้าไปแล้ว (keepalive รับได้ไม่เกิน 64 KB)
	// กฎบนบัญชีรับเฉพาะเลขรุ่นที่ต่อกันพอดี ถ้าเครื่องอื่นส่งไปก่อนจึงไม่ทับ  คืน false ถ้าไม่สำเร็จ ให้ใช้แบบปกติ
	async function sendLast(user, rev, save, by) {
		const name = `projects/${CONFIG.projectId}/databases/(default)/documents`;
		const body = JSON.stringify({ writes: [{
			update: { name: `${name}/saves/${user.uid}`, fields: { rev: { integerValue: String(rev + 1) }, save: { stringValue: save }, by: { stringValue: by } } },
			updateMask: { fieldPaths: ["rev", "save", "by"] },
			updateTransforms: [{ fieldPath: "at", setToServerValue: "REQUEST_TIME" }],
			currentDocument: { exists: true },
		}] });
		try {
			const answer = await within(20, fetch(`https://firestore.googleapis.com/v1/${name}:commit`, {
				method: "POST", credentials: "omit", referrerPolicy: "no-referrer", body,
				headers: { "Content-Type": "text/plain", Authorization: `Bearer ${await user.getIdToken()}` },
				keepalive: new Blob([body]).size < 60000,
			}));
			return answer.ok;
		} catch (err) {
			console.warn(err);
			return false;
		}
	}

	// คอมเปิดเกมค้างไว้บนจอ แล้วไปเล่นในมือถือ พอกลับมาขยับเมาส์ให้ดูเซฟล่าสุดก่อน
	let touched = Date.now();
	for (const kind of ["pointermove", "pointerdown", "focus"]) addEventListener(kind, () => {
		const idle = Date.now() - touched;
		touched = Date.now();
		if (idle > 60000 && !document.hidden) send("shown");
	}, { capture: true, passive: true });

	function google(options) {
		const provider = new sdk.auth.GoogleAuthProvider();
		provider.setCustomParameters(options);
		return provider;
	}

	function unpack(found) {
		const d = found.exists() ? found.data() : { rev: 0 };
		listed = me in (d.phones || {});
		ringers = Object.keys(d.phones || {}).length;
		return { rev: d.rev, save: d.save || "", by: d.by || "", bell: listed };
	}

	// เวลาของข้อความถัดไปที่ต้องส่ง 0 คือไม่มี หรือไม่มีเครื่องไหนรอรับ
	function nextBell(bells, phones) {
		const coming = (bells || []).map((bell) => bell.at).filter((at) => at > Date.now() / 1000);
		return Object.keys(phones).length && coming.length ? Math.min(...coming) : 0;
	}

	// วันหนึ่งมีข้อความเดียวจริงๆ แม้เซฟใหม่หลายรอบ: จำอันที่ถึงเวลาไปแล้วของวันนี้ไว้ และตัดอันอื่นของวันนี้ออก
	function oncePerDay(coming, sent) {
		const now = Date.now() / 1000;
		const day = (at) => new Date(at * 1000).toDateString();
		const rang = sent.filter((bell) => bell.at <= now && day(bell.at) === day(now)).slice(-1);
		return [...rang, ...coming.filter((bell) => !rang.length || day(bell.at) !== day(now))].slice(0, 4);
	}

	// แก้รายชื่อเครื่องที่รับข้อความ  change คืน false ถ้าไม่มีอะไรต้องแก้  คืน false ถ้ายังไม่มีเซฟ
	function changePhones(change) {
		editing = (async () => {
			await pushing;
			let phones = null;
			await sdk.store.runTransaction(sdk.db, async (step) => {
				phones = null;
				const found = await step.get(place());
				if (!found.exists()) return;
				phones = { ...found.data().phones };
				if (change(phones) === false) return;
				step.update(place(), { phones, next: nextBell(found.data().bells, phones) || sdk.store.deleteField() });
			});
			listed = phones !== null && me in phones;
			if (phones) ringers = Object.keys(phones).length;
			return phones !== null;
		})();
		return editing;
	}

	// ลบเครื่องนี้ออกจากรายชื่อ รอการลงทะเบียนที่กำลังบันทึกให้จบก่อน ไม่งั้นจะถูกเขียนกลับทีหลัง
	async function forget() {
		silenced++;
		await editing.catch(() => {});
		if (listed) await changePhones((phones) => me in phones && delete phones[me]);
	}

	// เบราว์เซอร์บางครั้งเงียบไปเฉยๆ จึงรอไม่เกินเวลานี้
	function within(seconds, work) {
		return Promise.race([work, new Promise((done, fail) => setTimeout(() => fail(new Error("no answer in time")), seconds * 1000))]);
	}

	// ตัวรับข้อความของเกมนี้ ถ้ามีอยู่แล้วใช้ต่อเลย สั่งติดตั้งซ้ำแล้วบางครั้งไม่ได้คำตอบ
	async function receiver() {
		const home = new URL("./", location.href).href;
		const found = await navigator.serviceWorker.getRegistration(home);
		return found && found.scope === home ? found : null;
	}

	// ที่อยู่รับข้อความของเครื่องนี้จาก Firebase
	async function address() {
		post = post || await import(SDK + "messaging.js");
		const worker = await receiver() || await navigator.serviceWorker.register("bell.js");
		await navigator.serviceWorker.ready;
		const box = post.getMessaging(sdk.main);
		return new Promise((done, fail) => {
			post.onRegistered(box, done);
			post.register(box, { serviceWorkerRegistration: worker }).catch(fail);
		});
	}

	// ลงทะเบียนรับข้อความ แล้วจดที่อยู่ของเครื่องนี้ไว้กับเซฟ  คืนว่าเปิดอยู่ไหม
	async function answerBell() {
		const before = silenced;
		await unhooking;
		const id = await within(25, address());
		if (silenced !== before) return false;
		const there = await changePhones((phones) => {
			if (silenced !== before) return false;
			if (phones[me] && phones[me].id === id) return false;
			phones[me] = { id, at: Math.floor(Date.now() / 1000) };
			const oldest = Object.keys(phones).sort((a, b) => phones[a].at - phones[b].at);
			while (oldest.length > 5) delete phones[oldest.shift()];
		});
		if (!there) throw new Error("no save yet");
		return silenced === before;
	}

	// เครื่องนี้ไม่รับข้อความอีก ไม่ต้องล็อกอินอยู่ก็ทำได้ และทำไม่สำเร็จก็ไม่ขวางงานอื่น
	// goodbye คือคนนี้ไปแล้ว ยกเลิกช่องรับของเบราว์เซอร์ด้วย  แค่ปิดแจ้งเตือนไม่ทำ เพราะเบราว์เซอร์ให้ขอช่องใหม่ถี่ๆ ไม่ได้
	function unhookBell(goodbye) {
		silenced++;
		renewed = false;
		unhooking = (async () => {
			if (!("serviceWorker" in navigator)) return;
			const worker = await within(8, receiver()).catch(console.warn);
			if (!worker) return;
			await within(8, (async () => {
				post = post || await import(SDK + "messaging.js");
				const ids = await import(SDK + "installations.js");
				await post.unregister(post.getMessaging(sdk.main));
				// ทิ้งเลขรับข้อความ คนต่อไปที่ใช้เครื่องนี้จะได้เลขใหม่
				await ids.deleteInstallations(ids.getInstallations(sdk.main));
			})()).catch(console.warn);
			// ต่อให้ตอนนี้ไม่มีเน็ต ข้อความที่ส่งมาทีหลังก็ไม่ขึ้นเครื่องนี้
			if (goodbye) await within(8, worker.pushManager.getSubscription().then((box) => box && box.unsubscribe())).catch(console.warn);
		})();
		return unhooking;
	}

	async function ringing(work) {
		try {
			send("bell", { on: await work() });
		} catch (err) {
			send("bell_error", { what: explain(err) });
		}
	}

	// ขออนุญาตแจ้งเตือนได้เฉพาะตอนแตะ
	document.getElementById("bell").addEventListener("click", async () => {
		const answer = await Notification.requestPermission();
		send(answer === "granted" ? "allowed" : "refused");
	});

	// หน้าต่าง Google ต้องเปิดทันทีในการแตะ ไม่งั้น Safari บังไว้
	document.getElementById("login").addEventListener("click", () => {
		if (!sdk && !detour) return;
		if (detour) {
			send("signing");
			return goAway();
		}
		const opened = sdk.auth.signInWithPopup(sdk.gate, google({ prompt: "select_account" }));
		send("signing");
		watch(opened, "error");
		attempt(() => opened);
	});

	// ให้ยืนยันกับ Google อีกครั้งก่อนลบ กันคนอื่นที่ยืมเครื่องมากดลบ และ Firebase ก็บังคับ
	document.getElementById("erase").addEventListener("click", () => {
		const user = sdk && sdk.gate.currentUser;
		if (!user) return;
		if (detour) {
			send("erasing");
			return goAway(user.uid);
		}
		const opened = sdk.auth.reauthenticateWithPopup(user, google({ login_hint: user.email || "" }));
		watch(opened, "erase_error");
		eraseWith(user, opened);
	});

	// opened คือคำยืนยันจาก Google ว่าเป็นเจ้าของบัญชีจริง
	function eraseWith(user, opened) {
		send("erasing");
		attempt(async () => {
			await opened;
			// ตอบช้าจนเกมบอกไปแล้วว่ายังไม่ได้ลบ ต้องหยุดส่งเซฟอีกครั้งก่อนลบ
			send("erasing");
			await pushing;
			// ถอดตัวรับก่อน ให้สองขั้นที่ลบข้อมูลอยู่ติดกัน
			await unhookBell(true);
			localStorage.setItem(ERASING, user.uid);
			await sdk.store.deleteDoc(sdk.store.doc(sdk.db, "saves", user.uid));
			await finishErasing(user);
		}, "erase_error");
	}

	async function removeLogin(user) {
		// เน็ตสะดุดตรงนี้จะเหลือชื่อกับอีเมลค้างไว้ จึงลองซ้ำ
		for (let left = 3; ; left--) {
			try {
				asked = true;
				await sdk.auth.deleteUser(user);
				break;
			} catch (err) {
				// ลบไปแล้วแต่ไม่ได้คำตอบ หรืออีกแท็บลบให้แล้ว
				const now = sdk.gate.currentUser;
				if (!now || now.uid !== user.uid) break;
				asked = false;
				if (left === 0 || String(err && err.code).includes("recent-login")) throw err;
				await new Promise((done) => setTimeout(done, 1500));
			}
		}
		localStorage.removeItem(ERASING);
		send("erased");
	}

	// เซฟบนบัญชีหายไปแล้ว ถ้าลบล็อกอินไม่สำเร็จต้องบอกว่ายังไม่เสร็จ และเกมจะยังไม่ให้ออกจากระบบ เพราะน้องเหลืออยู่แค่ในเครื่องนี้
	async function finishErasing(user) {
		try {
			await removeLogin(user);
		} catch (err) {
			console.warn(err);
			send("half_erased");
		}
	}

	// เซฟถูกลบแล้วแต่ล็อกอินยังอยู่ เพราะปิดแท็บหรือเน็ตหลุดกลางคัน  คืน true เมื่อจัดการแล้ว
	async function erasedHalfway(found) {
		const user = sdk.gate.currentUser;
		if (localStorage.getItem(ERASING) !== user.uid) return false;
		if (found.exists()) {
			localStorage.removeItem(ERASING);
			return false;
		}
		await finishErasing(user);
		return true;
	}

	document.addEventListener("visibilitychange", () => { touched = Date.now(); });
	document.addEventListener("visibilitychange", () => send(document.hidden ? "hidden" : "shown"));

	return {
		// เว็บอื่นเอาเกมไปฝังแล้วหลอกให้กดปุ่มบัญชีไม่ได้
		ready: CONFIG !== null && window.top === window.self,
		listen(callback) { tell = callback; },
		start(device) {
			me = device;
			attempt(load);
		},
		trapped,
		member() { return localStorage.getItem(MEMBER) === "1" || localStorage.getItem(CARRIED) === "1"; },
		// เพิ่งกลับมาจากหน้า Google ต้องทำต่อให้จบเอง ไม่ต้องรอให้เปิดแผ่นบัญชี
		returning() { return carried !== null; },
		fetch() {
			attempt(async () => {
				const user = sdk.gate.currentUser;
				const found = await within(20, sdk.store.getDoc(place()));
				// เปลี่ยนคนระหว่างรอ คำตอบนี้เป็นของบัญชีก่อน
				if (sdk.gate.currentUser !== user || await erasedHalfway(found)) return;
				const d = unpack(found);
				send("save", d);
				// ที่อยู่รับข้อความของเครื่องเปลี่ยนได้เอง ตรวจใหม่ทุกครั้งที่เปิดเกม
				if (d.bell && !renewed && Notification.permission === "granted") {
					renewed = true;
					answerBell().catch((err) => {
						console.warn(err);
						renewed = false;
					});
				}
			});
		},
		// เซฟมาจากเกมรุ่นใหม่กว่า โหลดหน้าใหม่ให้เอง ไม่เกินครั้งละ 10 นาที กันวนไม่รู้จบ
		renew() {
			if (Date.now() - Number(localStorage.getItem(RENEWED) || 0) < 600000) return false;
			localStorage.setItem(RENEWED, String(Date.now()));
			// รอให้เกมเขียนเซฟลงเครื่องก่อน
			setTimeout(() => location.reload(), 1500);
			return true;
		},
		push(rev, save, by, old, bells) {
			// อีกแท็บเขียนเซฟใหม่กว่านี้แล้ว ของในแท็บนี้เก่า ห้ามส่งทับ
			if (window.tabGuard && tabGuard.stale()) {
				if (!document.hidden) location.reload();
				return;
			}
			const coming = JSON.parse(bells);
			const user = sdk.gate.currentUser;
			pushing = attempt(async () => {
				let clash = null;
				// มีเครื่องรับแจ้งเตือน ต้องคิดข้อความใหม่ด้วย จึงใช้แบบปกติ
				const quick = rev > 0 && !old && ringers === 0 && await sendLast(user, rev, save, by);
				if (!quick) await within(30, sdk.store.runTransaction(sdk.db, async (step) => {
					const found = await step.get(place());
					const d = found.exists() ? found.data() : { rev: 0 };
					clash = d.rev === rev ? null : found;
					if (clash) return;
					const phones = d.phones || {};
					// next เลยเวลาแล้วแปลว่าตัวส่งยังไม่ได้ส่ง และก่อนมีเครื่องรับก็ไม่เคยส่ง
					const sent = d.next <= Date.now() / 1000 ? [] : (d.bells || []).filter((bell) => Object.values(phones).some((phone) => phone.at <= bell.at));
					const bells = oncePerDay(coming, sent);
					const next = nextBell(bells, phones);
					listed = me in phones;
					ringers = Object.keys(phones).length;
					step.set(place(), {
						rev: rev + 1, save, by, old: old || d.old || "", at: sdk.store.serverTimestamp(),
						phones, bells, ...(next ? { next } : {}),
					});
				}));
				if (!clash) {
					// ตอนหน้าถูกซ่อน เกมเขียนไฟล์ลงเครื่องไม่ทัน จดตรงนี้ทันทีแทน (account.gd catch_up)
					try {
						localStorage.setItem(SENT, JSON.stringify({ uid: user.uid, rev: rev + 1, edits: JSON.parse(save).edits, by }));
					} catch (err) { console.warn(err); }
					send("pushed", { rev: rev + 1 });
				}
				else if (!await erasedHalfway(clash)) send("conflict", unpack(clash));
			});
		},
		sent() { return localStorage.getItem(SENT) || ""; },
		leave() {
			attempt(async () => {
				// ออกแล้วเครื่องนี้ต้องไม่ได้ข้อความของน้องบ้านเดิม ลบชื่อเครื่องไม่สำเร็จจึงยังไม่ออก
				await within(15, forget());
				asked = true;
				await sdk.auth.signOut(sdk.gate);
				unhookBell(true);
			}, "leave_error");
		},
		// iPhone รับแจ้งเตือนได้เฉพาะเกมที่เปิดจากไอคอนบนหน้าจอโฮม
		canRing() {
			const apple = /iPhone|iPad/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
			if (apple && !navigator.standalone) return "install";
			if (!("Notification" in window && "serviceWorker" in navigator && "PushManager" in window)) return "none";
			return Notification.permission === "denied" ? "denied" : "yes";
		},
		ring() { ringing(answerBell); },
		hush() {
			ringing(async () => {
				await within(15, forget());
				await unhookBell();
				return false;
			});
		},
	};
}());
window.account = account;
