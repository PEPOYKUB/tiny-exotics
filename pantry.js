// โมเดลของสัตว์แต่ละชนิดแยกเป็นชุด (scripts/stock.gd) เข้าเกมก่อนแล้วค่อยโหลดชุดที่เหลือเงียบๆ
// ถ้าผู้เล่นต้องใช้ชุดที่ยังไม่มา จอรอจะขึ้นจนกว่าจะได้  build.ps1 ใส่รายการ {ชนิด: [ไฟล์, ขนาด]} ให้
const pantry = (function () {
	const LIST = { "bushbaby": ["more_bushbaby.bin?v=c42f1227", 6532577], "chinchilla": ["more_chinchilla.bin?v=073459dc", 8454625], "dormouse": ["more_dormouse.bin?v=94ff5097", 3595115], "frog": ["more_frog.bin?v=e77cca03", 8886040], "gecko": ["more_gecko.bin?v=a84523b1", 8304381], "giant": ["more_giant.bin?v=be065a6a", 2679531], "glider": ["more_glider.bin?v=4dd0ae80", 5364314], "guineapig": ["more_guineapig.bin?v=08b99a61", 9758366], "hedgehog": ["more_hedgehog.bin?v=73a924c6", 3584328], "m_bushbaby": ["more_m_bushbaby.bin?v=6d7576eb", 2332980], "m_bushbaby_baby": ["more_m_bushbaby_baby.bin?v=1666f770", 2307421], "m_bushbaby_cocoa": ["more_m_bushbaby_cocoa.bin?v=186bbb3e", 2332971], "m_bushbaby_cocoa_baby": ["more_m_bushbaby_cocoa_baby.bin?v=101507a5", 2308184], "m_bushbaby_cocoa_young": ["more_m_bushbaby_cocoa_young.bin?v=f90d949d", 2324379], "m_bushbaby_honey": ["more_m_bushbaby_honey.bin?v=966ae637", 2333470], "m_bushbaby_honey_baby": ["more_m_bushbaby_honey_baby.bin?v=d1986e90", 2308510], "m_bushbaby_honey_young": ["more_m_bushbaby_honey_young.bin?v=c7616e0c", 2324566], "m_bushbaby_white": ["more_m_bushbaby_white.bin?v=5dff791a", 2328523], "m_bushbaby_white_baby": ["more_m_bushbaby_white_baby.bin?v=ff1113c5", 2301546], "m_bushbaby_white_young": ["more_m_bushbaby_white_young.bin?v=f4dfef44", 2319317], "m_bushbaby_young": ["more_m_bushbaby_young.bin?v=add2ed9a", 2323396], "m_chinchilla": ["more_m_chinchilla.bin?v=5b825447", 2339142], "m_chinchilla_baby": ["more_m_chinchilla_baby.bin?v=7e5a4962", 2305940], "m_chinchilla_beige": ["more_m_chinchilla_beige.bin?v=bd178b88", 2337268], "m_chinchilla_beige_baby": ["more_m_chinchilla_beige_baby.bin?v=a024a37c", 2305462], "m_chinchilla_beige_young": ["more_m_chinchilla_beige_young.bin?v=a188537b", 2325749], "m_chinchilla_velvet": ["more_m_chinchilla_velvet.bin?v=053036aa", 2338519], "m_chinchilla_velvet_baby": ["more_m_chinchilla_velvet_baby.bin?v=94b212a2", 2305998], "m_chinchilla_velvet_young": ["more_m_chinchilla_velvet_young.bin?v=51a722fb", 2326927], "m_chinchilla_white": ["more_m_chinchilla_white.bin?v=742f5dcc", 2334258], "m_chinchilla_white_baby": ["more_m_chinchilla_white_baby.bin?v=0e571e74", 2302252], "m_chinchilla_white_young": ["more_m_chinchilla_white_young.bin?v=59fab75b", 2322657], "m_chinchilla_young": ["more_m_chinchilla_young.bin?v=4e34b9ac", 2327376], "m_dormouse": ["more_m_dormouse.bin?v=9b152af8", 1833776], "m_dormouse_baby": ["more_m_dormouse_baby.bin?v=f2e6b67f", 1804749], "m_dormouse_pied": ["more_m_dormouse_pied.bin?v=774e15ff", 1834407], "m_dormouse_pied_baby": ["more_m_dormouse_pied_baby.bin?v=1d5021c1", 1805517], "m_dormouse_pied_young": ["more_m_dormouse_pied_young.bin?v=43306856", 1824012], "m_dormouse_white": ["more_m_dormouse_white.bin?v=390999b1", 1831355], "m_dormouse_whitetail": ["more_m_dormouse_whitetail.bin?v=63172e03", 1834347], "m_dormouse_whitetail_baby": ["more_m_dormouse_whitetail_baby.bin?v=cafcf00b", 1805866], "m_dormouse_whitetail_young": ["more_m_dormouse_whitetail_young.bin?v=6ecf9023", 1823977], "m_dormouse_white_baby": ["more_m_dormouse_white_baby.bin?v=6fbd5f30", 1800841], "m_dormouse_white_young": ["more_m_dormouse_white_young.bin?v=8aa170fe", 1820899], "m_dormouse_young": ["more_m_dormouse_young.bin?v=d7c12438", 1822272], "m_frog": ["more_m_frog.bin?v=26d85c3d", 1899033], "m_frog_baby": ["more_m_frog_baby.bin?v=d607989e", 1913491], "m_frog_cocoa": ["more_m_frog_cocoa.bin?v=3bd5623b", 1899324], "m_frog_cocoa_baby": ["more_m_frog_cocoa_baby.bin?v=1c30062a", 1912350], "m_frog_cocoa_young": ["more_m_frog_cocoa_young.bin?v=9613e9a9", 1898220], "m_frog_mint": ["more_m_frog_mint.bin?v=6e754a3b", 1897246], "m_frog_mint_baby": ["more_m_frog_mint_baby.bin?v=c26b3bf6", 1911219], "m_frog_mint_young": ["more_m_frog_mint_young.bin?v=8ad710d3", 1898209], "m_frog_peach": ["more_m_frog_peach.bin?v=0fc3d9d2", 1896126], "m_frog_peach_baby": ["more_m_frog_peach_baby.bin?v=b7bfc5e2", 1910284], "m_frog_peach_young": ["more_m_frog_peach_young.bin?v=5f02c23d", 1896147], "m_frog_young": ["more_m_frog_young.bin?v=6b43c837", 1897716], "m_gecko": ["more_m_gecko.bin?v=30f9a0fc", 3398988], "m_gecko_baby": ["more_m_gecko_baby.bin?v=8276aa95", 3361045], "m_gecko_night": ["more_m_gecko_night.bin?v=8789782a", 3402670], "m_gecko_night_baby": ["more_m_gecko_night_baby.bin?v=9b672037", 3365083], "m_gecko_night_young": ["more_m_gecko_night_young.bin?v=186d98be", 3392072], "m_gecko_snow": ["more_m_gecko_snow.bin?v=bc3f3f9d", 3396477], "m_gecko_snow_baby": ["more_m_gecko_snow_baby.bin?v=848e5a19", 3363763], "m_gecko_snow_young": ["more_m_gecko_snow_young.bin?v=f11689d5", 3388216], "m_gecko_tangerine": ["more_m_gecko_tangerine.bin?v=c934247e", 3407245], "m_gecko_tangerine_baby": ["more_m_gecko_tangerine_baby.bin?v=e703da84", 3371565], "m_gecko_tangerine_young": ["more_m_gecko_tangerine_young.bin?v=7a141321", 3394455], "m_gecko_young": ["more_m_gecko_young.bin?v=eee0e5fa", 3383362], "m_giant": ["more_m_giant.bin?v=ef5efd53", 692876], "m_giant_baby": ["more_m_giant_baby.bin?v=10fe3a23", 693656], "m_giant_black": ["more_m_giant_black.bin?v=e31eddad", 692389], "m_giant_black_baby": ["more_m_giant_black_baby.bin?v=8d0a28a0", 693229], "m_giant_black_young": ["more_m_giant_black_young.bin?v=b48ec00c", 694070], "m_giant_cream": ["more_m_giant_cream.bin?v=8b511082", 692102], "m_giant_cream_baby": ["more_m_giant_cream_baby.bin?v=c545bd89", 693281], "m_giant_cream_young": ["more_m_giant_cream_young.bin?v=6aede2e4", 693499], "m_giant_grey": ["more_m_giant_grey.bin?v=dcda7ba4", 692931], "m_giant_grey_baby": ["more_m_giant_grey_baby.bin?v=c7d68930", 693434], "m_giant_grey_young": ["more_m_giant_grey_young.bin?v=5818c9a3", 694465], "m_giant_tri": ["more_m_giant_tri.bin?v=ebe97a05", 693376], "m_giant_tri_baby": ["more_m_giant_tri_baby.bin?v=d84c0e3e", 693931], "m_giant_tri_young": ["more_m_giant_tri_young.bin?v=63bb1ac3", 694515], "m_giant_young": ["more_m_giant_young.bin?v=0b7e2cf9", 694255], "m_glider": ["more_m_glider.bin?v=1530119a", 1969263], "m_glider_baby": ["more_m_glider_baby.bin?v=078f1c0c", 1946866], "m_glider_cream": ["more_m_glider_cream.bin?v=bb1f2440", 1968097], "m_glider_cream_baby": ["more_m_glider_cream_baby.bin?v=f94a97c5", 1945739], "m_glider_cream_young": ["more_m_glider_cream_young.bin?v=05824400", 1958061], "m_glider_mosaic": ["more_m_glider_mosaic.bin?v=61cba212", 1968907], "m_glider_mosaic_baby": ["more_m_glider_mosaic_baby.bin?v=973d8722", 1947944], "m_glider_mosaic_young": ["more_m_glider_mosaic_young.bin?v=ca9ae68b", 1959667], "m_glider_white": ["more_m_glider_white.bin?v=d017cee7", 1965340], "m_glider_white_baby": ["more_m_glider_white_baby.bin?v=4577b465", 1942339], "m_glider_white_young": ["more_m_glider_white_young.bin?v=5f6ef439", 1955044], "m_glider_young": ["more_m_glider_young.bin?v=25215b20", 1958487], "m_guineapig": ["more_m_guineapig.bin?v=4346b7fc", 1502722], "m_guineapig_baby": ["more_m_guineapig_baby.bin?v=177ef89b", 1504803], "m_guineapig_choco": ["more_m_guineapig_choco.bin?v=38b789cc", 1502325], "m_guineapig_choco_baby": ["more_m_guineapig_choco_baby.bin?v=921cd4e6", 1488038], "m_guineapig_choco_young": ["more_m_guineapig_choco_young.bin?v=ea51c5ca", 1544235], "m_guineapig_himalaya": ["more_m_guineapig_himalaya.bin?v=eba8f34b", 1497741], "m_guineapig_himalaya_baby": ["more_m_guineapig_himalaya_baby.bin?v=f32130c3", 1479972], "m_guineapig_himalaya_young": ["more_m_guineapig_himalaya_young.bin?v=acfedd2b", 1538451], "m_guineapig_tri": ["more_m_guineapig_tri.bin?v=e6c32186", 1506309], "m_guineapig_tri_baby": ["more_m_guineapig_tri_baby.bin?v=45d33057", 1480213], "m_guineapig_tri_young": ["more_m_guineapig_tri_young.bin?v=76af9613", 1538293], "m_guineapig_young": ["more_m_guineapig_young.bin?v=87c54fcd", 1546155], "m_hamster_agouti": ["more_m_hamster_agouti.bin?v=05de3996", 650426], "m_hamster_agouti_baby": ["more_m_hamster_agouti_baby.bin?v=49ab7c07", 651181], "m_hamster_agouti_young": ["more_m_hamster_agouti_young.bin?v=fcd1b45f", 651187], "m_hamster_albino": ["more_m_hamster_albino.bin?v=9dd6fe7d", 648536], "m_hamster_albino_baby": ["more_m_hamster_albino_baby.bin?v=52e7727b", 649424], "m_hamster_albino_young": ["more_m_hamster_albino_young.bin?v=59225545", 649479], "m_hamster_baby": ["more_m_hamster_baby.bin?v=fa79c68d", 651100], "m_hamster_opal": ["more_m_hamster_opal.bin?v=d4c495f5", 649904], "m_hamster_opal_baby": ["more_m_hamster_opal_baby.bin?v=934de71e", 651275], "m_hamster_opal_young": ["more_m_hamster_opal_young.bin?v=53da9751", 651178], "m_hamster_winter": ["more_m_hamster_winter.bin?v=7ca5c8d2", 648599], "m_hamster_winter_baby": ["more_m_hamster_winter_baby.bin?v=59350cd4", 649907], "m_hamster_winter_young": ["more_m_hamster_winter_young.bin?v=f2982a40", 649634], "m_hamster_young": ["more_m_hamster_young.bin?v=940c8b61", 650935], "m_hedgehog": ["more_m_hedgehog.bin?v=a043ea19", 916814], "m_hedgehog_albino": ["more_m_hedgehog_albino.bin?v=d6391c6c", 915212], "m_hedgehog_albino_baby": ["more_m_hedgehog_albino_baby.bin?v=a6f18317", 864477], "m_hedgehog_albino_young": ["more_m_hedgehog_albino_young.bin?v=d1906b0c", 890186], "m_hedgehog_baby": ["more_m_hedgehog_baby.bin?v=2743ed34", 867026], "m_hedgehog_cinnamon": ["more_m_hedgehog_cinnamon.bin?v=327580d8", 917855], "m_hedgehog_cinnamon_baby": ["more_m_hedgehog_cinnamon_baby.bin?v=b7f397f2", 869427], "m_hedgehog_cinnamon_young": ["more_m_hedgehog_cinnamon_young.bin?v=f55183ec", 888762], "m_hedgehog_pepper": ["more_m_hedgehog_pepper.bin?v=7a554449", 916873], "m_hedgehog_pepper_baby": ["more_m_hedgehog_pepper_baby.bin?v=77d7c1d7", 869927], "m_hedgehog_pepper_young": ["more_m_hedgehog_pepper_young.bin?v=a72eed96", 892290], "m_hedgehog_young": ["more_m_hedgehog_young.bin?v=08927020", 890615], "m_lop": ["more_m_lop.bin?v=d757b06a", 1217752], "m_lop_baby": ["more_m_lop_baby.bin?v=961f6530", 1219158], "m_lop_blue": ["more_m_lop_blue.bin?v=3c2dbb62", 1215539], "m_lop_blue_baby": ["more_m_lop_blue_baby.bin?v=5b1db4a2", 1218128], "m_lop_blue_young": ["more_m_lop_blue_young.bin?v=d1c04da7", 1217926], "m_lop_broken": ["more_m_lop_broken.bin?v=4f1840d5", 1211741], "m_lop_broken_baby": ["more_m_lop_broken_baby.bin?v=cbc69aa6", 1214510], "m_lop_broken_young": ["more_m_lop_broken_young.bin?v=6b57c563", 1214175], "m_lop_choco": ["more_m_lop_choco.bin?v=c5e8b90f", 1217528], "m_lop_choco_baby": ["more_m_lop_choco_baby.bin?v=9a2f961a", 1219663], "m_lop_choco_young": ["more_m_lop_choco_young.bin?v=1c0a38fe", 1220010], "m_lop_young": ["more_m_lop_young.bin?v=87623ee9", 1218413], "m_rabbit": ["more_m_rabbit.bin?v=804e9d4c", 1162590], "m_rabbit_baby": ["more_m_rabbit_baby.bin?v=6450c616", 1164969], "m_rabbit_dutch": ["more_m_rabbit_dutch.bin?v=b9f5af19", 1158216], "m_rabbit_dutch_baby": ["more_m_rabbit_dutch_baby.bin?v=fff71f98", 1160293], "m_rabbit_dutch_young": ["more_m_rabbit_dutch_young.bin?v=0fe1b666", 1161269], "m_rabbit_grey": ["more_m_rabbit_grey.bin?v=e0d8faad", 1163089], "m_rabbit_grey_baby": ["more_m_rabbit_grey_baby.bin?v=b7a42c2c", 1164096], "m_rabbit_grey_young": ["more_m_rabbit_grey_young.bin?v=0993c117", 1165355], "m_rabbit_white": ["more_m_rabbit_white.bin?v=fdd7f4ed", 1160301], "m_rabbit_white_baby": ["more_m_rabbit_white_baby.bin?v=f79fd396", 1162595], "m_rabbit_white_young": ["more_m_rabbit_white_young.bin?v=667ccde4", 1162317], "m_rabbit_young": ["more_m_rabbit_young.bin?v=f4cf479f", 1164214], "m_snake": ["more_m_snake.bin?v=bb6da800", 1148325], "m_snake_albino": ["more_m_snake_albino.bin?v=2f062039", 1147909], "m_snake_albino_baby": ["more_m_snake_albino_baby.bin?v=86671115", 1127775], "m_snake_albino_young": ["more_m_snake_albino_young.bin?v=0981c8bb", 1139729], "m_snake_anery": ["more_m_snake_anery.bin?v=0a079908", 1148582], "m_snake_anery_baby": ["more_m_snake_anery_baby.bin?v=0b892b9d", 1128558], "m_snake_anery_young": ["more_m_snake_anery_young.bin?v=cff09c9d", 1140367], "m_snake_baby": ["more_m_snake_baby.bin?v=473f14f0", 1128944], "m_snake_caramel": ["more_m_snake_caramel.bin?v=57cf5714", 1148216], "m_snake_caramel_baby": ["more_m_snake_caramel_baby.bin?v=5e13a5c6", 1128514], "m_snake_caramel_young": ["more_m_snake_caramel_young.bin?v=20dcd983", 1140029], "m_snake_snow": ["more_m_snake_snow.bin?v=86959889", 1147612], "m_snake_snow_baby": ["more_m_snake_snow_baby.bin?v=c0520b03", 1127888], "m_snake_snow_young": ["more_m_snake_snow_young.bin?v=75a57a0f", 1139985], "m_snake_young": ["more_m_snake_young.bin?v=649bfb1d", 1140798], "m_spider": ["more_m_spider.bin?v=cefcba16", 2372178], "m_spider_baby": ["more_m_spider_baby.bin?v=ccda5ec1", 2373299], "m_spider_grey": ["more_m_spider_grey.bin?v=2f561e7f", 2381347], "m_spider_grey_baby": ["more_m_spider_grey_baby.bin?v=01cd0868", 2373913], "m_spider_grey_young": ["more_m_spider_grey_young.bin?v=8d964c91", 2418900], "m_spider_night": ["more_m_spider_night.bin?v=1e48c2b7", 2372069], "m_spider_night_baby": ["more_m_spider_night_baby.bin?v=0b701362", 2372569], "m_spider_night_young": ["more_m_spider_night_young.bin?v=dd29091f", 2419048], "m_spider_pink": ["more_m_spider_pink.bin?v=e069163a", 2383015], "m_spider_pink_baby": ["more_m_spider_pink_baby.bin?v=2a036243", 2368597], "m_spider_pink_young": ["more_m_spider_pink_young.bin?v=e5f10018", 2417397], "m_spider_young": ["more_m_spider_young.bin?v=12cb89c0", 2416303], "rabbit": ["more_rabbit.bin?v=43ebe720", 5963666], "snake": ["more_snake.bin?v=3e76482b", 3575347], "spider": ["more_spider.bin?v=a49a2c5d", 4519639] };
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
		// ลำดับมีแค่ของน้องที่เลี้ยงอยู่ คนที่เปิดประหยัดเน็ตจึงต้องได้ด้วย ไม่งั้นน้องโตแล้วไม่เปลี่ยนร่าง
		if (stocking) return;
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