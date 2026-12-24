// แชร์และบันทึกรูปน้องที่ถ่ายในเกม (scripts/photo_card.gd) รูปอยู่ในเครื่องผู้เล่นเท่านั้น ไม่ถูกส่งไปที่ไหน
window.photoKeep = (function () {
	const box = document.getElementById("keepsake");
	const picture = document.getElementById("keepsake_picture");
	let data = "";
	let file = null;

	function drop() {
		data = "";
		file = null;
		picture.removeAttribute("src");
		box.style.display = "none";
	}

	// แอปอื่นอย่าง Facebook บันทึกไฟล์จากปุ่มไม่ได้ ต้องแตะรูปค้างไว้แทน
	function show() {
		picture.src = data;
		box.style.display = "flex";
	}

	document.getElementById("share").addEventListener("click", async () => {
		if (!file) return;
		try {
			await navigator.share({ files: [file] });
		} catch (err) {
			// AbortError คือผู้เล่นเปลี่ยนใจเอง
			if (err.name !== "AbortError") show();
		}
	});

	document.getElementById("save").addEventListener("click", () => {
		if (!file) return;
		if (window.account && account.trapped() !== "") {
			show();
			return;
		}
		const url = URL.createObjectURL(file);
		const link = document.createElement("a");
		link.href = url;
		link.download = file.name;
		document.body.appendChild(link);
		link.click();
		link.remove();
		setTimeout(() => URL.revokeObjectURL(url), 60000);
	});

	box.addEventListener("click", (event) => {
		if (event.target !== picture) box.style.display = "none";
	});

	return {
		// มือถือส่วนใหญ่เปิดหน้าต่างแชร์ของเครื่องได้
		canShare() {
			try {
				return !!navigator.canShare && navigator.canShare({ files: [new File([new Uint8Array(1)], "a.jpg", { type: "image/jpeg" })] });
			} catch (err) {
				return false;
			}
		},
		hold(base64) {
			drop();
			const raw = atob(base64);
			data = "data:image/jpeg;base64," + base64;
			file = new File([Uint8Array.from(raw, (c) => c.charCodeAt(0))], `tiny-exotics-${Date.now()}.jpg`, { type: "image/jpeg" });
		},
		drop,
	};
}());
