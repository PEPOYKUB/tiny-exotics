// เปิดเกมครั้งแรกให้เร็ว: Godot เตรียม shader "เผื่อไว้" แบบเปิดแสงทุกชนิดพร้อมกันให้วัสดุทุกแบบ
// การ์ดจอแปลงนานชุดละหลายวินาที ทั้งที่ไม่เคยถูกใช้วาด เพราะตอนวาดจริง Godot ทำอีกชุดที่ตัดแสงที่ฉากไม่มีออก
// ตรงนี้ตัดแสงออกจากชุดเผื่อให้เหลือเบาๆ  ชุดที่ใช้วาดจริงมี DISABLE_ บอกไว้แล้ว จึงไม่ถูกแตะ
// ใช้ได้ตราบที่ฉากไม่มีสปอตไลต์ ไฟแผ่น หมอก และ lightmap พร้อมกันทั้งหมด
(function () {
	if (!window.WebGL2RenderingContext) return;
	const LIGHTS = ["LIGHTMAP", "LIGHT_DIRECTIONAL", "LIGHT_OMNI", "LIGHT_SPOT", "LIGHT_AREA", "FOG"];
	const version = /^#version [^\n]*\n/;
	const gl = WebGL2RenderingContext.prototype;
	const real = gl.shaderSource;

	gl.shaderSource = function (shader, text) {
		const head = text.slice(0, Math.max(0, text.indexOf("precision ")));
		const spare = head.includes("#define BASE_PASS\n") && !LIGHTS.some((name) => head.includes(`#define DISABLE_${name}\n`));
		if (spare && version.test(text)) {
			text = text.replace(version, (line) => line + LIGHTS.map((name) => `#define DISABLE_${name}\n`).join(""));
		}
		return real.call(this, shader, text);
	};
}());