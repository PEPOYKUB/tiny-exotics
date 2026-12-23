// ใช้เฉพาะชุดสำหรับ GitHub ซึ่งรับไฟล์ผ่านหน้าเว็บได้ไม่เกิน 25 MB ต่อไฟล์
// ไฟล์ใหญ่ถูกบีบแล้วแบ่งไว้เป็นชิ้น ตรงนี้ต่อกลับให้เกมเห็นเป็นไฟล์เดียว  build.ps1 ใส่รายชื่อชิ้นให้
(function () {
	const PARTS = {
		"index.pck": [["pck1.bin?v=12d6efc5", "pck2.bin?v=781ea2ac"], "application/octet-stream"],
		"index.wasm": [["wasm.bin?v=169cbaf8"], "application/wasm"],
	};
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
		if (PARTS[name]) {
			const [names, type] = PARTS[name];
			const body = joined(names).pipeThrough(new DecompressionStream("gzip"));
			return new Response(body, { headers: { "Content-Type": type } });
		}
		return real(what, options);
	};
}());
