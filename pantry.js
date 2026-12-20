// โมเดลของสัตว์แต่ละชนิดแยกเป็นชุด (scripts/stock.gd) เข้าเกมก่อนแล้วค่อยโหลดชุดที่เหลือเงียบๆ
// ถ้าผู้เล่นต้องใช้ชุดที่ยังไม่มา จอรอจะขึ้นจนกว่าจะได้  build.ps1 ใส่รายการ {ชนิด: [ไฟล์, ขนาด]} ให้
const pantry = (function () {
	const LIST = { "campbell": ["more_campbell.bin?v=161a67dc", 1531215], "giant": ["more_giant.bin?v=97faad44", 4575192], "hedgehog": ["more_hedgehog.bin?v=8a3877db", 6447126], "dormouse": ["more_dormouse.bin?v=988a0189", 10612668], "snake": ["more_snake.bin?v=b7b07b70", 6622527] };
	const AGAIN = 3000;
	const jars = {};
	let engine = null;
	let wanted = "";
	let opened = false;

	const el = (id) => document.getElementById(id);

	function bead(share) {
		const at = Math.min(Math.max(share, 0), 1) * 100 + "%";
		el("done").style.width = at;
		el("bead").style.left = at;
	}

	function tell(text) {
		el("notice").textContent = text;
		el("notice").style.display = text ? "block" : "none";
	}

	function cover(name) {
		if (wanted === name) return;
		wanted = name;
		tell("");
		bead(0);
		if (opened) document.querySelector("#print p").textContent = "กำลังไปรับน้อง";
		el("loading").style.display = "flex";
	}

	async function download(name) {
		const [file, size] = LIST[name];
		const answer = await fetch(file);
		if (!answer.ok) throw new Error(file + " " + answer.status);
		let got = 0;
		const counted = answer.body.pipeThrough(new TransformStream({
			transform(piece, out) {
				got += piece.length;
				if (wanted === name) {
					tell("");
					bead(got / size);
				}
				out.enqueue(piece);
			},
		}));
		const data = await new Response(counted.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();
		engine.copyToFS(`/tmp/${name}.pck`, data);
	}

	// คืน Promise ที่ไม่มีวันพัง ดูผลที่ jar.ready
	function fill(name) {
		const jar = jars[name] = jars[name] || { ready: false, busy: null, rest: 0 };
		if (jar.ready || jar.busy || Date.now() < jar.rest) return jar.busy || Promise.resolve();
		jar.busy = download(name).then(() => {
			jar.ready = true;
		}, (err) => {
			console.warn("pantry", name, err);
			jar.rest = Date.now() + AGAIN;
			if (wanted === name) tell("เน็ตช้าหรือหลุด กำลังลองใหม่ให้");
		}).finally(() => { jar.busy = null; });
		return jar.busy;
	}

	async function restock() {
		// เปิดโหมดประหยัดเน็ตไว้ ก็รอจนต้องใช้จริง
		if (navigator.connection && navigator.connection.saveData) return;
		await new Promise((go) => setTimeout(go, 4000));
		for (const name of Object.keys(LIST)) await fill(name);
	}

	return {
		bead,
		setup(made) { engine = made; },
		// เกมเรียกซ้ำๆ จนได้ true
		bring(name) {
			if (jars[name] && jars[name].ready) return true;
			cover(name);
			fill(name);
			return false;
		},
		taken(name) { if (wanted === name) bead(1); },
		spoiled(name) { jars[name] = { ready: false, busy: null, rest: Date.now() + AGAIN }; },
		open() {
			wanted = "";
			el("loading").style.display = "none";
			if (opened) return;
			opened = true;
			restock();
		},
	};
}());