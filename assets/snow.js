(function () {
	var C = window.SNYS;
	if (!C || Date.now() > C.end) return;
	var NS = 'http://www.w3.org/2000/svg';
	var MAX = 12; // Each snow edge is drawn pixel by pixel: keep the number of blocks small.
	var nav = navigator, con = nav.connection;
	var weak = (nav.hardwareConcurrency || 8) < 4 || (nav.deviceMemory || 8) < 4 || !!(con && con.saveData);
	var calm = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);

	// A mistyped selector must not stop the rest of the decor.
	function find(sel) {
		if (!sel) return [];
		try { return Array.prototype.slice.call(document.querySelectorAll(sel)); } catch (e) { return []; }
	}
	// Elements that cannot hold children, and tiny or hidden ones, get no decor.
	function blocks(sel) {
		return find(sel).filter(function (el) {
			return !/^(IMG|INPUT|TEXTAREA|SELECT|VIDEO|IFRAME|CANVAS|TR|TABLE|BODY|HTML)$/.test(el.tagName) && el.offsetWidth >= 60;
		}).slice(0, MAX);
	}
	function rel(el) { if (getComputedStyle(el).position === 'static') el.classList.add('snys-rel'); }
	function radius(el) { return parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0; }

	// Snow lying on the top edge of a block, following its rounded corners; drawn once per width.
	function snowCanvas(w, R) {
		var s = Math.min(window.devicePixelRatio || 1, 2);
		var P = 3, W = w + P * 2, H = 30, BE = 20; // P: overhang on each side, BE: the block's top edge inside the canvas.
		R = Math.min(R, 24);
		var c = document.createElement('canvas');
		c.width = Math.round(W * s); c.height = Math.round(H * s);
		var g = c.getContext('2d'), im = g.createImageData(c.width, c.height), d = im.data, k;
		var mounds = [], n = Math.max(2, Math.round(w / 70));
		for (k = 0; k < n; k++) mounds.push({ x: P + w * (k + 0.2 + Math.random() * 0.6) / n, r: 22 + Math.random() * 40, h: 2 + Math.random() * 4.5 });
		var lumps = [];
		for (k = 0; k < 3; k++) lumps.push({ l: [16, 9, 5.5][k] * (0.8 + Math.random() * 0.4), p: Math.random() * 6.28, a: [0.45, 0.2, 0.06][k] });
		function sm(e0, e1, x) { var t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0))); return t * t * (3 - 2 * t); }
		function edge(x) {
			var xx = x - P, dx = xx < R ? R - xx : (xx > w - R ? xx - (w - R) : 0);
			dx = Math.min(dx, R);
			return BE + (R ? R - Math.sqrt(Math.max(0, R * R - dx * dx)) : 0);
		}
		function thick(x) {
			var t = 4.2, i;
			for (i = 0; i < mounds.length; i++) { var m = mounds[i], q = (x - m.x) / m.r; t += m.h * Math.exp(-q * q * 2.2); }
			for (i = 0; i < lumps.length; i++) t += lumps[i].a * Math.sin(x / lumps[i].l * 6.283 + lumps[i].p);
			var env = sm(0, R + 8, x) * sm(0, R + 8, W - x); // Thinner over the corners.
			return Math.max(0, t * (0.25 + 0.75 * env));
		}
		function cap(x) { // The snow rounds off past the block's sides.
			var e = Math.min(x, W - x); return e < 3.2 ? Math.sqrt(Math.max(0, 1 - Math.pow((3.2 - e) / 3.2, 2))) : 1;
		}
		var NW = 64, nz = []; for (k = 0; k < NW * NW; k++) nz.push(Math.random());
		function noise(x, y) {
			var xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
			function v(a, b) { return nz[((a % NW + NW) % NW) + ((b % NW + NW) % NW) * NW]; }
			var a = v(xi, yi) + (v(xi + 1, yi) - v(xi, yi)) * fx, b = v(xi, yi + 1) + (v(xi + 1, yi + 1) - v(xi, yi + 1)) * fx;
			return a + (b - a) * fy;
		}
		for (var px = 0; px < c.width; px++) {
			var x = (px + 0.5) / s, e0 = edge(x), th = thick(x) * cap(x), t0 = e0 - th, b0 = e0 + Math.min(1.4, th * 0.35) * cap(x);
			var sl = (edge(x + 0.5) - thick(x + 0.5)) - (edge(x - 0.5) - thick(x - 0.5));
			for (var py = 0; py < c.height; py++) {
				var y = (py + 0.5) / s, i4 = (py * c.width + px) * 4;
				var a = th > 0.05 ? Math.min(1, Math.max(0, (y - t0) * s + 0.5)) * Math.min(1, Math.max(0, (b0 - y) * s + 0.5)) : 0;
				if (a > 0) {
					var depth = (y - t0) / Math.max(1.2, b0 - t0); // 0 at the crest, 1 at the bottom.
					// White in light and pale blue-grey in shade, so it reads on a white page too.
					var shade = 0.02 + 0.24 * Math.pow(depth, 1.5);
					shade += Math.max(-0.03, Math.min(0.07, sl * 0.09));
					if (y > e0) shade += 0.06 + 0.05 * (y - e0);
					shade += (noise(x * 0.8, y * 0.8) - 0.5) * 0.045 + (noise(x * 2.6, y * 2.6) - 0.5) * 0.025;
					shade = Math.max(-0.01, shade);
					d[i4] = 255 - shade * 135; d[i4 + 1] = 255 - shade * 105; d[i4 + 2] = 255 - shade * 70; d[i4 + 3] = 255 * a;
				} else if (y > b0 && y < b0 + 3 && th > 0.5 && x > P && x < W - P) {
					var q = 1 - (y - b0) / 3; // Faint contact shadow under the snow.
					d[i4] = 40; d[i4 + 1] = 50; d[i4 + 2] = 60; d[i4 + 3] = 255 * 0.14 * q * q;
				}
			}
		}
		g.putImageData(im, 0, 0);
		c.className = 'snys-snow'; c.setAttribute('aria-hidden', 'true');
		return c;
	}

	var fits = [];
	function putSnow(el) {
		var host = el.parentElement, c = null, drawn = 0;
		rel(host);
		function fit() {
			var w = el.offsetWidth; if (!w) { if (c) c.style.display = 'none'; return; }
			if (drawn !== w) { if (c) c.remove(); c = snowCanvas(w, radius(el)); drawn = w; host.appendChild(c); }
			c.style.cssText = 'position:absolute;pointer-events:none;display:block;margin:0;max-width:none;z-index:4;left:' + (el.offsetLeft - 3) + 'px;top:' + (el.offsetTop - 20) + 'px;width:' + (w + 6) + 'px;height:30px';
		}
		fit();
		fits.push(fit);
	}

	// The <div> around each drawing is what swings: an HTML layer is animated without repaints.
	function ball(color) {
		var box = document.createElement('div'), s = document.createElementNS(NS, 'svg');
		s.setAttribute('viewBox', '0 0 26 58');
		s.innerHTML = '<path d="M13 0V34" stroke="#b9b9b9" stroke-width="1"/><rect x="9.5" y="31" width="7" height="5" rx="1" fill="#c9b27a"/><circle cx="13" cy="46" r="11" fill="' + color + '"/><path d="M5 44 Q13 40 21 44" stroke="#fff" stroke-width="1.6" fill="none" opacity=".75"/><circle cx="9" cy="42" r="1.8" fill="#fff" opacity=".7"/>';
		box.setAttribute('aria-hidden', 'true'); box.appendChild(s);
		return box;
	}

	function garland(host) {
		rel(host);
		var box = document.createElement('div'), drawn = 0, layers = [];
		box.className = 'snys-l snys-gar'; box.setAttribute('aria-hidden', 'true');
		// Layer 0 is the wire; layers 1-3 each hold every third bulb and blink as a whole.
		for (var l = 0; l < 4; l++) {
			var svg = document.createElementNS(NS, 'svg');
			svg.setAttribute('preserveAspectRatio', 'none'); if (l) svg.setAttribute('class', 'snys-b');
			layers.push(svg); box.appendChild(svg);
		}
		host.appendChild(box);
		function draw() {
			var w = box.clientWidth || host.offsetWidth; if (!w || w === drawn) return;
			drawn = w;
			var step = 34, n = Math.ceil(w / step), colors = ['#4a90d9', '#f2c14e', '#ffffff', '#b8405e'], d = 'M0 4', b = ['', '', ''];
			for (var i = 0; i < n; i++) {
				var x = i * step + step / 2, k = colors[i % 4];
				d += ' Q' + x + ' 14 ' + (x + step / 2) + ' 4';
				b[i % 3] += '<rect x="' + (x - 1.5) + '" y="9" width="3" height="3" fill="#555"/><ellipse cx="' + x + '" cy="15.5" rx="3.6" ry="5" fill="' + k + '" stroke="' + (k === '#ffffff' ? '#cfd8df' : 'none') + '"/>';
			}
			layers.forEach(function (svg, i) {
				svg.setAttribute('viewBox', '0 0 ' + w + ' 22');
				svg.innerHTML = i ? b[i - 1] : '<path d="' + d + '" fill="none" stroke="#35604a" stroke-width="1.3"/>';
			});
		}
		draw();
		fits.push(draw);
	}

	function decor() {
		if (weak) document.documentElement.classList.add('snys-still');
		var head = find(C.garland)[0];
		if (head) garland(head);
		blocks(C.caps).forEach(putSnow);
		if (C.baubles) {
			var colors = ['#4a90d9', '#b8405e', '#f2c14e'];
			blocks(C.balls || C.caps).forEach(function (el, i) {
				rel(el);
				var s = ball(colors[i % 3]);
				s.className = 'snys-l snys-ball' + (i % 2 ? ' snys-left' : '');
				el.appendChild(s);
			});
		}
		var queued = 0;
		function refit() {
			if (!queued) queued = requestAnimationFrame(function () { queued = 0; fits.forEach(function (f) { f(); }); });
		}
		addEventListener('resize', refit);
		if (window.ResizeObserver) new ResizeObserver(refit).observe(document.body);
	}

	function snow() {
		if (!C.snow || weak || calm) return;
		var cv = document.createElement('canvas');
		var cx = cv.getContext && cv.getContext('2d');
		if (!cx) return;
		cv.id = 'snys-snow'; cv.setAttribute('aria-hidden', 'true'); document.body.appendChild(cv);
		var flakes = [], raf = 0, W = 0, H = 0, last = 0;
		function size() {
			var r = Math.min(window.devicePixelRatio || 1, 2), old = W;
			W = innerWidth; H = innerHeight;
			cv.width = W * r; cv.height = H * r; cx.setTransform(r, 0, 0, r, 0, 0);
			// Phones resize the height on every scroll (address bar): keep the flakes then.
			if (W === old) return;
			flakes = [];
			for (var i = 0, n = Math.min(60, Math.round(W / 22)); i < n; i++) flakes.push({ x: Math.random() * W, y: Math.random() * H, r: 1.2 + Math.random() * 2.6, s: 21 + Math.random() * 48, a: Math.random() * 6.3 });
		}
		function tick(t) {
			if (Date.now() > C.end) { cv.remove(); raf = 0; return; }
			// Movement by elapsed time: a slow frame does not freeze or jump the flakes.
			var dt = last ? Math.min((t - last) / 1000, 0.05) : 0.016; last = t;
			cx.clearRect(0, 0, W, H);
			cx.fillStyle = 'rgba(255,255,255,.95)'; cx.strokeStyle = 'rgba(120,150,175,.45)'; cx.lineWidth = 0.8;
			for (var i = 0; i < flakes.length; i++) {
				var f = flakes[i];
				f.y += f.s * dt; f.a += 0.72 * dt; f.x += Math.sin(f.a) * 21 * dt;
				if (f.y > H + 5) { f.y = -5; f.x = Math.random() * W; }
				cx.beginPath(); cx.arc(f.x, f.y, f.r, 0, 6.283); cx.fill(); cx.stroke();
			}
			raf = requestAnimationFrame(tick);
		}
		function run() {
			cancelAnimationFrame(raf); raf = 0; last = 0;
			if (document.hidden || !cv.isConnected) return;
			size(); raf = requestAnimationFrame(tick);
			cv.style.opacity = '1';
		}
		addEventListener('resize', function () { if (raf) size(); });
		document.addEventListener('visibilitychange', run);
		run();
	}

	// Start after load and when the browser is idle, so theme scripts go first.
	function start() {
		decor();
		if (window.requestIdleCallback) requestIdleCallback(snow, { timeout: 2000 }); else setTimeout(snow, 600);
	}
	if (document.readyState === 'complete') start(); else addEventListener('load', start);
})();
