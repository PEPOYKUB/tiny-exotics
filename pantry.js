// โมเดลของสัตว์แต่ละชนิดแยกเป็นชุด (scripts/stock.gd) เข้าเกมก่อนแล้วค่อยโหลดชุดที่เหลือเงียบๆ
// ถ้าผู้เล่นต้องใช้ชุดที่ยังไม่มา จอรอจะขึ้นจนกว่าจะได้  build.ps1 ใส่รายการ {ชนิด: [ไฟล์, ขนาด]} ให้
const pantry = (function () {
	const LIST = { "dormouse": ["more_dormouse.bin?v=138f7c71", 3276535], "giant": ["more_giant.bin?v=216dc7e1", 2499366], "hedgehog": ["more_hedgehog.bin?v=62b7a7d4", 3411456], "m_dormouse": ["more_m_dormouse.bin?v=9b152af8", 1833776], "m_dormouse_baby": ["more_m_dormouse_baby.bin?v=f2e6b67f", 1804749], "m_dormouse_pied": ["more_m_dormouse_pied.bin?v=774e15ff", 1834407], "m_dormouse_pied_baby": ["more_m_dormouse_pied_baby.bin?v=1d5021c1", 1805517], "m_dormouse_pied_young": ["more_m_dormouse_pied_young.bin?v=43306856", 1824012], "m_dormouse_white": ["more_m_dormouse_white.bin?v=390999b1", 1831355], "m_dormouse_whitetail": ["more_m_dormouse_whitetail.bin?v=63172e03", 1834347], "m_dormouse_whitetail_baby": ["more_m_dormouse_whitetail_baby.bin?v=cafcf00b", 1805866], "m_dormouse_whitetail_young": ["more_m_dormouse_whitetail_young.bin?v=6ecf9023", 1823977], "m_dormouse_white_baby": ["more_m_dormouse_white_baby.bin?v=6fbd5f30", 1800841], "m_dormouse_white_young": ["more_m_dormouse_white_young.bin?v=8aa170fe", 1820899], "m_dormouse_young": ["more_m_dormouse_young.bin?v=d7c12438", 1822272], "m_giant": ["more_m_giant.bin?v=6d509b2b", 547182], "m_giant_baby": ["more_m_giant_baby.bin?v=cbd146cb", 546714], "m_giant_black": ["more_m_giant_black.bin?v=6d9e1719", 546367], "m_giant_black_baby": ["more_m_giant_black_baby.bin?v=842ff6cb", 546248], "m_giant_black_young": ["more_m_giant_black_young.bin?v=f8c8a7ed", 546526], "m_giant_cream": ["more_m_giant_cream.bin?v=85f69d4d", 545600], "m_giant_cream_baby": ["more_m_giant_cream_baby.bin?v=f5888aa9", 546070], "m_giant_cream_young": ["more_m_giant_cream_young.bin?v=6021067c", 546384], "m_giant_grey": ["more_m_giant_grey.bin?v=e4d53b75", 546636], "m_giant_grey_baby": ["more_m_giant_grey_baby.bin?v=8b35a13c", 546907], "m_giant_grey_young": ["more_m_giant_grey_young.bin?v=e2e6b37c", 546728], "m_giant_tri": ["more_m_giant_tri.bin?v=368817c7", 546990], "m_giant_tri_baby": ["more_m_giant_tri_baby.bin?v=4fc645ea", 547268], "m_giant_tri_young": ["more_m_giant_tri_young.bin?v=79416124", 547453], "m_giant_young": ["more_m_giant_young.bin?v=18a4ec40", 547116], "m_hamster_agouti": ["more_m_hamster_agouti.bin?v=7ef44880", 532857], "m_hamster_agouti_baby": ["more_m_hamster_agouti_baby.bin?v=c294751d", 532183], "m_hamster_agouti_young": ["more_m_hamster_agouti_young.bin?v=3d66e5b9", 532976], "m_hamster_albino": ["more_m_hamster_albino.bin?v=154de112", 530106], "m_hamster_albino_baby": ["more_m_hamster_albino_baby.bin?v=053c0d07", 530378], "m_hamster_albino_young": ["more_m_hamster_albino_young.bin?v=c6851cda", 530945], "m_hamster_baby": ["more_m_hamster_baby.bin?v=209bc604", 532845], "m_hamster_opal": ["more_m_hamster_opal.bin?v=461c7d03", 532741], "m_hamster_opal_baby": ["more_m_hamster_opal_baby.bin?v=68b59d64", 532167], "m_hamster_opal_young": ["more_m_hamster_opal_young.bin?v=85afba8d", 532891], "m_hamster_winter": ["more_m_hamster_winter.bin?v=3b562973", 531156], "m_hamster_winter_baby": ["more_m_hamster_winter_baby.bin?v=5247989a", 531452], "m_hamster_winter_young": ["more_m_hamster_winter_young.bin?v=c0682d67", 531135], "m_hamster_young": ["more_m_hamster_young.bin?v=0b78382b", 532132], "m_hedgehog": ["more_m_hedgehog.bin?v=b820dd6d", 782070], "m_hedgehog_albino": ["more_m_hedgehog_albino.bin?v=72f0a769", 780295], "m_hedgehog_albino_baby": ["more_m_hedgehog_albino_baby.bin?v=74c21336", 728481], "m_hedgehog_albino_young": ["more_m_hedgehog_albino_young.bin?v=d242bb75", 754058], "m_hedgehog_baby": ["more_m_hedgehog_baby.bin?v=eeb391e8", 731260], "m_hedgehog_cinnamon": ["more_m_hedgehog_cinnamon.bin?v=04c36ec7", 782649], "m_hedgehog_cinnamon_baby": ["more_m_hedgehog_cinnamon_baby.bin?v=7db69c0e", 733513], "m_hedgehog_cinnamon_young": ["more_m_hedgehog_cinnamon_young.bin?v=3512b3c6", 753271], "m_hedgehog_pepper": ["more_m_hedgehog_pepper.bin?v=10607077", 782305], "m_hedgehog_pepper_baby": ["more_m_hedgehog_pepper_baby.bin?v=a0717098", 734568], "m_hedgehog_pepper_young": ["more_m_hedgehog_pepper_young.bin?v=b4ef1933", 757096], "m_hedgehog_young": ["more_m_hedgehog_young.bin?v=6d8f0bd8", 755310], "m_lop": ["more_m_lop.bin?v=d757b06a", 1217752], "m_lop_baby": ["more_m_lop_baby.bin?v=961f6530", 1219158], "m_lop_blue": ["more_m_lop_blue.bin?v=3c2dbb62", 1215539], "m_lop_blue_baby": ["more_m_lop_blue_baby.bin?v=5b1db4a2", 1218128], "m_lop_blue_young": ["more_m_lop_blue_young.bin?v=d1c04da7", 1217926], "m_lop_broken": ["more_m_lop_broken.bin?v=4f1840d5", 1211741], "m_lop_broken_baby": ["more_m_lop_broken_baby.bin?v=cbc69aa6", 1214510], "m_lop_broken_young": ["more_m_lop_broken_young.bin?v=6b57c563", 1214175], "m_lop_choco": ["more_m_lop_choco.bin?v=c5e8b90f", 1217528], "m_lop_choco_baby": ["more_m_lop_choco_baby.bin?v=9a2f961a", 1219663], "m_lop_choco_young": ["more_m_lop_choco_young.bin?v=1c0a38fe", 1220010], "m_lop_young": ["more_m_lop_young.bin?v=87623ee9", 1218413], "m_rabbit": ["more_m_rabbit.bin?v=804e9d4c", 1162590], "m_rabbit_baby": ["more_m_rabbit_baby.bin?v=6450c616", 1164969], "m_rabbit_dutch": ["more_m_rabbit_dutch.bin?v=b9f5af19", 1158216], "m_rabbit_dutch_baby": ["more_m_rabbit_dutch_baby.bin?v=fff71f98", 1160293], "m_rabbit_dutch_young": ["more_m_rabbit_dutch_young.bin?v=0fe1b666", 1161269], "m_rabbit_grey": ["more_m_rabbit_grey.bin?v=e0d8faad", 1163089], "m_rabbit_grey_baby": ["more_m_rabbit_grey_baby.bin?v=b7a42c2c", 1164096], "m_rabbit_grey_young": ["more_m_rabbit_grey_young.bin?v=0993c117", 1165355], "m_rabbit_white": ["more_m_rabbit_white.bin?v=fdd7f4ed", 1160301], "m_rabbit_white_baby": ["more_m_rabbit_white_baby.bin?v=f79fd396", 1162595], "m_rabbit_white_young": ["more_m_rabbit_white_young.bin?v=667ccde4", 1162317], "m_rabbit_young": ["more_m_rabbit_young.bin?v=f4cf479f", 1164214], "m_snake": ["more_m_snake.bin?v=bb6da800", 1148325], "m_snake_albino": ["more_m_snake_albino.bin?v=2f062039", 1147909], "m_snake_albino_baby": ["more_m_snake_albino_baby.bin?v=86671115", 1127775], "m_snake_albino_young": ["more_m_snake_albino_young.bin?v=0981c8bb", 1139729], "m_snake_anery": ["more_m_snake_anery.bin?v=0a079908", 1148582], "m_snake_anery_baby": ["more_m_snake_anery_baby.bin?v=0b892b9d", 1128558], "m_snake_anery_young": ["more_m_snake_anery_young.bin?v=cff09c9d", 1140367], "m_snake_baby": ["more_m_snake_baby.bin?v=473f14f0", 1128944], "m_snake_caramel": ["more_m_snake_caramel.bin?v=57cf5714", 1148216], "m_snake_caramel_baby": ["more_m_snake_caramel_baby.bin?v=5e13a5c6", 1128514], "m_snake_caramel_young": ["more_m_snake_caramel_young.bin?v=20dcd983", 1140029], "m_snake_snow": ["more_m_snake_snow.bin?v=86959889", 1147612], "m_snake_snow_baby": ["more_m_snake_snow_baby.bin?v=c0520b03", 1127888], "m_snake_snow_young": ["more_m_snake_snow_young.bin?v=75a57a0f", 1139985], "m_snake_young": ["more_m_snake_young.bin?v=649bfb1d", 1140798], "rabbit": ["more_rabbit.bin?v=80948d0f", 5380678], "snake": ["more_snake.bin?v=87b8c246", 3192326] };
	const AGAIN = 3000;
	const jars = {};
	let engine = null;
	let wanted = "";
	let opened = false;
	// ชุดที่เกมบอกว่าน่าจะได้ใช้ เรียงจากด่วนสุด (scripts/stock.gd plan) ไม่ได้โหลดทุกชุด
	let order = [];
	let stocking = false;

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

	// โหลดตามลำดับที่เกมบอกทีละชุด ถ้าเกมส่งลำดับใหม่มาระหว่างนั้น ชุดถัดไปจะหยิบจากลำดับใหม่
	async function restock() {
		// เปิดโหมดประหยัดเน็ตไว้ ก็รอจนต้องใช้จริง
		if (stocking || (navigator.connection && navigator.connection.saveData)) return;
		stocking = true;
		await new Promise((go) => setTimeout(go, 4000));
		for (;;) {
			const next = order.find((name) => LIST[name] && !(jars[name] && jars[name].ready) && !(jars[name] && Date.now() < jars[name].rest));
			if (!next) break;
			await fill(next);
		}
		stocking = false;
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
		// โหลดเสร็จแล้วหรือยัง ไม่ขึ้นจอรอ
		ready(name) { return !!(jars[name] && jars[name].ready); },
		taken(name) { if (wanted === name) bead(1); },
		spoiled(name) { jars[name] = { ready: false, busy: null, rest: Date.now() + AGAIN }; },
		plan(list) {
			order = list;
			if (opened) restock();
		},
		open(list) {
			wanted = "";
			el("loading").style.display = "none";
			if (list) order = list;
			if (opened) return;
			opened = true;
			restock();
		},
	};
}());