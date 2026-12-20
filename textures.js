// iPhone บางเครื่องอ่านพื้นผิวที่มีภาพย่อ (mipmap) ออกมาเป็นสีดำ กรง น้อง และกระดาษจึงดำหมด ส่วนรูปที่ไม่มีภาพย่อยังปกติ (ผู้เล่นแจ้ง 21 ธ.ค. 2026)
// ตรงนี้ลองอ่านพื้นผิวพวกนั้นเป็นระยะ ถ้าดำทั้งที่ไม่ควรดำ ให้ใช้แค่ภาพขนาดเต็ม ถ้ายังดำอยู่ก็เปิดหน้าใหม่ให้หนึ่งครั้งแบบไม่ใช้ภาพย่อเลย
// เครื่องที่ปกติไม่ถูกแก้อะไรเลย
(function () {
	if (!window.WebGL2RenderingContext) return;
	const RELOADED = "tiny-exotics-redrawn";
	const proto = WebGL2RenderingContext.prototype;
	const upload = proto.texImage2D;
	const remove = proto.deleteTexture;
	// พื้นผิว -> ระดับสุดท้าย  เก็บเฉพาะที่มีภาพย่อและจุดกลางภาพไม่ดำ
	const known = new Map();
	// พื้นผิวที่ให้ใช้แค่ภาพขนาดเต็ม Godot ตั้งค่านี้ใหม่ทุกครั้งที่เปลี่ยนวิธีอ่าน จึงต้องคุมไว้
	const capped = new WeakSet();
	let capping = false;
	// เพิ่งเปิดหน้าใหม่เพราะภาพดำ รอบนี้ไม่ส่งภาพย่อให้การ์ดจอเลย
	const plain = since() < 600000;
	let gl = null;
	let full = null;
	let tool = null;
	let checks = 0;
	let timer = 0;

	// จุดกลางภาพสว่างแค่ไหน (0-765)
	function middle(width, height, format, type, data, start) {
		const size = format === 6408 ? 4 : format === 6407 ? 3 : 0;
		if (!size || type !== 5121 || !data || data.BYTES_PER_ELEMENT !== 1) return 0;
		const row = Math.ceil(width * size / 4) * 4;
		const at = (start || 0) + (height >> 1) * row + (width >> 1) * size;
		return data[at] + data[at + 1] + data[at + 2];
	}

	function since() {
		try {
			return Date.now() - Number(sessionStorage.getItem(RELOADED) || 0);
		} catch (e) {
			return Infinity;
		}
	}

	function cap(on, texture) {
		capped.add(texture);
		capping = true;
		on.texParameteri(on.TEXTURE_2D, on.TEXTURE_MAX_LEVEL, 0);
	}

	for (const name of ["texParameteri", "texParameterf"]) {
		const real = proto[name];
		proto[name] = function (target, key, value) {
			if (capping && target === 3553 && key === 33085 && capped.has(this.getParameter(this.TEXTURE_BINDING_2D))) value = 0;
			return real.call(this, target, key, value);
		};
	}

	proto.texImage2D = function (...a) {
		if (plain && a[0] === 3553 && a[1] > 0 && a.length >= 9) {
			const texture = this.getParameter(this.TEXTURE_BINDING_2D);
			if (a[1] === 1) cap(this, texture);
			if (full) watch(this, texture, 0);
			return undefined;
		}
		const answer = upload.apply(this, a);
		if (a[0] === 3553 && a.length >= 9) {
			if (a[1] === 0) full = middle(a[3], a[4], a[6], a[7], a[8], a[9]) > 120;
			else if (full) watch(this, this.getParameter(this.TEXTURE_BINDING_2D), a[1]);
		}
		return answer;
	};
	function watch(on, texture, last) {
		gl = on;
		known.set(texture, last);
		if (!timer) timer = setTimeout(look, 1000);
	}

	proto.deleteTexture = function (texture) {
		known.delete(texture);
		return remove.call(this, texture);
	};

	function prepare() {
		const program = gl.createProgram();
		for (const [kind, text] of [
			[gl.VERTEX_SHADER, "#version 300 es\nvoid main() { gl_Position = vec4(0.0, 0.0, 0.0, 1.0); gl_PointSize = 4.0; }"],
			[gl.FRAGMENT_SHADER, "#version 300 es\nprecision highp float;\nuniform sampler2D image;\nuniform float level;\nout vec4 color;\nvoid main() { color = vec4(textureLod(image, vec2(0.501), gl_FragCoord.x < 1.0 ? 0.0 : level).rgb, 1.0); }"],
		]) {
			const part = gl.createShader(kind);
			gl.shaderSource(part, text);
			gl.compileShader(part);
			gl.attachShader(program, part);
			gl.deleteShader(part);
		}
		gl.linkProgram(program);
		const paper = gl.createRenderbuffer();
		const before = gl.getParameter(gl.RENDERBUFFER_BINDING);
		gl.bindRenderbuffer(gl.RENDERBUFFER, paper);
		gl.renderbufferStorage(gl.RENDERBUFFER, gl.RGBA8, 2, 1);
		gl.bindRenderbuffer(gl.RENDERBUFFER, before);
		return { program, paper, frame: gl.createFramebuffer(), points: gl.createVertexArray(), level: gl.getUniformLocation(program, "level"), image: gl.getUniformLocation(program, "image") };
	}

	// วาดพื้นผิวลงจุดเล็กๆ สองจุด: ภาพเต็ม และภาพย่อระดับสุดท้าย
	function dark(texture, last) {
		const seen = new Uint8Array(8);
		gl.bindTexture(gl.TEXTURE_2D, texture);
		const way = gl.getTexParameter(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER);
		const most = gl.getTexParameter(gl.TEXTURE_2D, gl.TEXTURE_MAX_LEVEL);
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAX_LEVEL, last);
		gl.uniform1f(tool.level, last);
		gl.drawArrays(gl.POINTS, 0, 1);
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, way);
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAX_LEVEL, most);
		gl.readPixels(0, 0, 2, 1, gl.RGBA, gl.UNSIGNED_BYTE, seen);
		return seen[0] + seen[1] + seen[2] < 30 || seen[4] + seen[5] + seen[6] < 30;
	}

	// คืนจำนวนพื้นผิวที่ซ่อม และที่ซ่อมไม่ได้
	function repair() {
		tool = tool || prepare();
		const get = (name) => gl.getParameter(name);
		const on = [gl.BLEND, gl.DEPTH_TEST, gl.SCISSOR_TEST, gl.CULL_FACE, gl.STENCIL_TEST, gl.RASTERIZER_DISCARD].filter((k) => gl.isEnabled(k));
		const was = {
			draw: get(gl.DRAW_FRAMEBUFFER_BINDING), read: get(gl.READ_FRAMEBUFFER_BINDING), program: get(gl.CURRENT_PROGRAM),
			points: get(gl.VERTEX_ARRAY_BINDING), view: get(gl.VIEWPORT), mask: get(gl.COLOR_WRITEMASK), unit: get(gl.ACTIVE_TEXTURE),
			pack: get(gl.PIXEL_PACK_BUFFER_BINDING), align: get(gl.PACK_ALIGNMENT),
		};
		let mended = 0;
		let broken = 0;
		on.forEach((k) => gl.disable(k));
		gl.activeTexture(gl.TEXTURE0);
		const texture = get(gl.TEXTURE_BINDING_2D);
		const sampler = get(gl.SAMPLER_BINDING);
		gl.bindSampler(0, null);
		gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null);
		gl.pixelStorei(gl.PACK_ALIGNMENT, 4);
		gl.bindFramebuffer(gl.FRAMEBUFFER, tool.frame);
		gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, tool.paper);
		gl.bindVertexArray(tool.points);
		gl.useProgram(tool.program);
		gl.uniform1i(tool.image, 0);
		gl.viewport(0, 0, 2, 1);
		gl.colorMask(true, true, true, true);
		for (const [item, last] of known) {
			if (!dark(item, last)) continue;
			cap(gl, item);
			if (dark(item, 0)) broken++;
			else {
				mended++;
				known.set(item, 0);
			}
		}
		gl.bindTexture(gl.TEXTURE_2D, texture);
		gl.bindSampler(0, sampler);
		gl.activeTexture(was.unit);
		gl.colorMask(...was.mask);
		gl.viewport(...was.view);
		gl.useProgram(was.program);
		gl.bindVertexArray(was.points);
		gl.bindBuffer(gl.PIXEL_PACK_BUFFER, was.pack);
		gl.pixelStorei(gl.PACK_ALIGNMENT, was.align);
		gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, was.draw);
		gl.bindFramebuffer(gl.READ_FRAMEBUFFER, was.read);
		on.forEach((k) => gl.enable(k));
		return { mended, broken };
	}

	function reload() {
		try {
			if (since() < 600000) return;
			sessionStorage.setItem(RELOADED, String(Date.now()));
		} catch (e) {
			// จำไม่ได้ว่าเปิดใหม่ไปแล้วหรือยัง ไม่เสี่ยงวนไม่จบ
			return;
		}
		location.reload();
	}

	// ช่วงแรกดูบ่อย หลังจากนั้นนานๆ ครั้ง
	function look() {
		timer = setTimeout(look, ++checks < 10 ? 2000 : 20000);
		if (document.hidden || !gl || gl.isContextLost()) return;
		requestAnimationFrame(() => {
			const found = repair();
			if (found.mended || found.broken) console.info(`textures: mended ${found.mended}, broken ${found.broken}`);
			if (found.broken) reload();
		});
	}

	document.addEventListener("visibilitychange", () => {
		if (document.hidden || !timer) return;
		clearTimeout(timer);
		timer = setTimeout(look, 300);
	});
}());
