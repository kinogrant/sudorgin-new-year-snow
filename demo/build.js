// node build.js — writes index.html from the plugin's own CSS, JS and sanitizer patterns.
const fs = require('fs');
const path = require('path');
const read = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const php = read('sudorgin-new-year-snow.php');
const pattern = name => php.match(new RegExp(name + "\\s*=\\s*'/(.+)/';"))[1];

const cfg = {
	end: Date.UTC(2100, 0, 1), snow: true, garland: '.top', caps: '.card, .hero', baubles: true, balls: '.card'
};

const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Sudorgin New Year Snow — demo</title>
<style>
*{box-sizing:border-box}
body{margin:0;background:#1c2430;color:#e8edf3;font:16px/1.5 system-ui,Segoe UI,Arial,sans-serif}
.top{position:sticky;top:0;z-index:5;background:#121821;padding:14px 24px;display:flex;gap:16px;align-items:center;justify-content:space-between}
main{max-width:1100px;margin:0 auto;padding:56px 24px 40px}
.hero{background:#26344a;border-radius:16px;padding:28px;margin-bottom:36px}
.hero h1{margin:0 0 8px;font-size:28px;line-height:1.2}
.hero p{margin:0 0 18px}
button{font:inherit;font-weight:600;border:0;border-radius:10px;padding:0 22px;height:44px;background:#f2c14e;color:#121821;cursor:pointer}
.grid{display:grid;grid-template-columns:repeat(3,1fr);gap:36px 20px}
.card{background:#26344a;border-radius:14px;padding:64px 18px 18px;min-height:170px}
.card h2{margin:0 0 6px;font-size:18px}
.card p{margin:0}
.panel{display:flex;gap:14px;align-items:center;font-variant-numeric:tabular-nums;font-size:14px}
.panel label{display:flex;gap:6px;align-items:center;min-height:40px;cursor:pointer}
footer{text-align:center;padding:0 24px 96px;font-size:14px}
a{color:#9fcbff}
@media (max-width:700px){.grid{grid-template-columns:1fr}.top{padding:10px 14px;flex-wrap:wrap;gap:4px}main{padding:44px 14px 24px}}
</style>
<style id="snys-css">
${read('assets/snow.css')}</style>
</head>
<body>
<header class="top">
<b>Demo shop window</b>
<div class="panel"><label><input type="checkbox" id="sw" checked> Snow and decor</label><span id="fps" aria-live="off">measuring…</span></div>
</header>
<main>
<section class="hero">
<h1>New Year snow for WordPress</h1>
<p>This page runs the same CSS and JavaScript as the plugin. Turn the decor off and compare the frame readout.</p>
<button type="button" id="btn">Button stays clickable</button>
</section>
<div class="grid">
<div class="card"><h2>Falling snow</h2><p>One canvas over the page, up to 60 flakes.</p></div>
<div class="card"><h2>Snow on blocks</h2><p>Drawn once per block width and follows rounded corners.</p></div>
<div class="card"><h2>Baubles</h2><p>Optional. A CSS swing on the blocks you choose.</p></div>
</div>
</main>
<footer><a href="https://sudorgin.net/">sudorgin.net</a> · <a href="https://github.com/kinogrant">GitHub</a><div id="test"></div></footer>
<script>
(function () {
	var off = /[?&]snow=off/.test(location.search), sw = document.getElementById('sw');
	sw.checked = !off;
	sw.onchange = function () { location.search = sw.checked ? '' : '?snow=off'; };
	if (!off) window.SNYS = ${JSON.stringify(cfg)};
	var n = 0, t0 = 0;
	requestAnimationFrame(function loop(t) {
		if (!t0 || t - t0 > 2000) { t0 = t; n = 0; }
		else if (++n && t - t0 > 1000) {
			document.getElementById('fps').textContent = (n * 1000 / (t - t0)).toFixed(0) + ' FPS · ' + ((t - t0) / n).toFixed(1) + ' ms';
			t0 = t; n = 0;
		}
		requestAnimationFrame(loop);
	});
	document.getElementById('btn').onclick = function () { this.textContent = 'Clicked'; };

	// index.html?test — the patterns come from the PHP file; the date rule mirrors snys_default_until().
	if (/[?&]test/.test(location.search)) {
		var strip = new RegExp(${JSON.stringify(pattern('SNYS_SELECTOR_STRIP'))}, 'g'), date = new RegExp(${JSON.stringify(pattern('SNYS_DATE_FORMAT'))});
		var until = function (y, md) { return (md > '01-15' ? y + 1 : y) + '-01-15'; };
		var cases = [
			['.a > .b:hover'.replace(strip, '') === '.a > .b:hover', 'child selector survives'],
			['<\\/script><x>{}\\n'.replace(strip, '') === '/script>x>', 'tags, braces, newlines removed'],
			[date.test('2027-01-15') && !date.test('15.01.2027') && !date.test('2027-1-5'), 'date format'],
			[until(2026, '12-25') === '2027-01-15', 'December: next January'],
			[until(2027, '01-15') === '2027-01-15', '15 January: same day'],
			[until(2027, '01-16') === '2028-01-15', '16 January: next year']
		];
		var bad = cases.filter(function (c) { return !c[0]; }).map(function (c) { return c[1]; });
		document.getElementById('test').textContent = bad.length ? 'Self-check failed: ' + bad.join(', ') : 'Self-check passed: ' + cases.length;
	}
})();
</script>
<script id="snys-js">
${read('assets/snow.js')}</script>
</body>
</html>
`;
fs.writeFileSync(path.join(__dirname, 'index.html'), html);
console.log('index.html', Buffer.byteLength(html), 'bytes');
