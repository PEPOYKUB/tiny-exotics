// ใช้เฉพาะชุดสำหรับ GitHub ซึ่งรับไฟล์ผ่านหน้าเว็บได้ไม่เกิน 25 MB ต่อไฟล์
// ไฟล์ใหญ่ถูกแบ่งไว้เป็นชิ้น ตรงนี้ต่อกลับให้เกมเห็นเป็นไฟล์เดียว  build.ps1 ใส่รายชื่อชิ้นให้
(function () {
	const PARTS = { "index.pck": ["pck1.bin", "pck2.bin", "pck3.bin"] };
	const real = window.fetch.bind(window);

	function joined(names) {
		let i = 0;
		let reader = null;
		return new ReadableStream({
			async pull(out) {
				for (;;) {
					if (!reader) {
						if (i === names.length) {
							out.close();
							return;
						}
						const answer = await real(names[i++]);
						if (!answer.ok) throw new Error("missing " + names[i - 1]);
						reader = answer.body.getReader();
					}
					const { done, value } = await reader.read();
					if (!done) {
						out.enqueue(value);
						return;
					}
					reader = null;
				}
			},
		});
	}

	window.fetch = async function (what, options) {
		const name = String(what.url || what).split("?")[0].split("/").pop();
		if (name === "index.wasm") {
			const body = joined(["wasm.bin"]).pipeThrough(new DecompressionStream("gzip"));
			return new Response(body, { headers: { "Content-Type": "application/wasm" } });
		}
		if (PARTS[name]) {
			return new Response(joined(PARTS[name]), { headers: { "Content-Type": "application/octet-stream" } });
		}
		return real(what, options);
	};
}());
