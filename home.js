// วางเกมไว้หน้าโฮมของมือถือ: บอกเกมว่าเครื่องนี้ทำแบบไหน (scripts/home_card.gd) และกดแทนให้ถ้าเบราว์เซอร์ยอม
// ทดสอบบนคอมได้โดยใส่ tiny-exotics-home-test ใน localStorage เป็นชื่อวิธี เช่น apple
window.homeIcon = (function () {
	const TOLD = "tiny-exotics-home-told";
	const agent = navigator.userAgent;
	let asked = null;
	let done = false;

	addEventListener("beforeinstallprompt", (event) => {
		event.preventDefault();
		asked = event;
	});
	addEventListener("appinstalled", () => {
		asked = null;
		done = true;
	});

	// เบราว์เซอร์ให้ถามได้เฉพาะตอนแตะปุ่มของหน้าเว็บจริงๆ และถามได้ครั้งเดียว
	document.getElementById("install").addEventListener("click", () => {
		if (!asked) return;
		const question = asked;
		asked = null;
		question.prompt();
		question.userChoice.then((answer) => { done = done || answer.outcome === "accepted"; }, () => {});
	});

	return {
		way() {
			try {
				const test = localStorage.getItem("tiny-exotics-home-test");
				if (test) return test;
			} catch (err) { /* เบราว์เซอร์ไม่ให้จำ */ }
			if (done || navigator.standalone === true || matchMedia("(display-mode: standalone)").matches) return "";
			if (window.account && account.trapped() !== "") return "trapped";
			if (asked) return "ask";
			if (/iPhone|iPod/.test(agent)) return /CriOS|FxiOS|EdgiOS/.test(agent) ? "ipad" : "apple";
			if (/iPad/.test(agent) || (/Macintosh/.test(agent) && navigator.maxTouchPoints > 1)) return "ipad";
			if (/Android/.test(agent)) return /SamsungBrowser/.test(agent) ? "samsung" : "android";
			return "";
		},
		// น้องชวนแค่ครั้งเดียว
		told() {
			try {
				if (localStorage.getItem(TOLD)) return true;
				localStorage.setItem(TOLD, "1");
				return false;
			} catch (err) {
				return true;
			}
		},
	};
}());
