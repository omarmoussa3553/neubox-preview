{
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };

/* ---------- content ---------- */
// Days to Alexandria. [origin, how, shortest, longest, countries served]. Hong Kong stays "on request" until confirmed.
const ROUTES = [
  ['Istanbul', 'Turkey', 5, 5, ['Turkey']],
  ['Genoa', 'Italy', 7, 7, ['Italy']],
  ['Barcelona or Castellón', 'Spain', 10, 10, ['Spain']],
  ['Portugal', 'Via Spain', 12, 12, ['Portugal']],
  ['Nhava Sheva', 'India', 15, 20, ['India']],
  ['Hamburg', 'For Northern and Central Europe', 21, 21, ['Germany', 'Netherlands', 'Belgium', 'France', 'Austria', 'Switzerland', 'Czech Republic', 'Poland', 'Hungary', 'Slovenia', 'Croatia', 'Romania', 'Denmark', 'Sweden', 'Norway']],
  ['Shanghai, Ningbo or Qingdao', 'China, direct service', 25, 30, ['China (Shanghai, Ningbo, Qingdao)']],
  ['Other ports in China and Taiwan', 'Via Hong Kong', 35, 40, ['China (other ports)', 'Taiwan']],
  ['Singapore and Vietnam', 'Via Hong Kong', 35, 40, ['Singapore', 'Vietnam']],
  ['Japan, Korea and Southeast Asia', 'Via Hong Kong', 45, 50, ['Japan', 'South Korea', 'Thailand', 'Malaysia', 'Indonesia', 'Philippines']],
  ['Hong Kong', 'Weekly direct service', null, null, ['Hong Kong']]
];
const SERVICES = [
  ['LCL import consolidation', 'Weekly consolidated containers into Alexandria, for shipments of any size.'],
  ['Door-to-door', 'Pickup and delivery planned around your schedule and when your cargo is ready.'],
  ['Origin pickup (EXW)', "We collect from your supplier's door and bring the cargo to the origin warehouse."],
  ['Weekly sailings', 'Fixed departures and clear cut-offs, including direct services.'],
  ['Alexandria CFS handling', 'Deconsolidation, handling and storage at destination.'],
  ['Nafeza and ACI support', "Guidance on Egypt's Advance Cargo Information requirements."],
  ['Itemized quotes', 'Every charge shown with its unit, currency and validity.'],
  ['Dedicated customer service', 'A specialist LCL import team that keeps you updated until release.']
];
const days = r => r[2] == null ? 'On request' : (r[2] === r[3] ? r[2] : r[2] + '–' + r[3]) + ' days';
function bars(box, list) {
  for (const r of list) {
    const d = el('div', 'bar'), b = el('b', '', r[0]), s = el('span'), i = el('i');
    b.append(el('small', '', r[1])); i.style.width = (r[3] || 0) / 50 * 100 + '%'; s.append(i); d.append(b, s, el('em', '', days(r))); box.append(d);
  }
}
bars($('#homebars'), [ROUTES[0], ROUTES[1], ROUTES[2], ROUTES[4], ROUTES[5], ROUTES[6]]);
bars($('#allbars'), ROUTES);
// Each service has its own moment from the 3D story beside it (picture number in d/).
const SHOTS = [200, 109, 152, 390, 176, 238, 214, 322];
SERVICES.forEach(([h, p], i) => { const d = el('div'); d.append(el('h2', '', h), el('p', '', p)); $('#svc').append(d); const m = el('img'); m.alt = ''; m.loading = 'lazy'; m.src = 'd/' + String(SHOTS[i]).padStart(4, '0') + '.webp?v=6'; $('#pics').append(m); });
// The item nearest the middle of the screen is the bright one, and brings its picture.
const spot = $$('.svc,.vals').map(b => [...b.children]);
function lit() {
  for (const list of spot) {
    if (!list[0].offsetParent) continue; let n = 0, best = 1e9; const y = innerHeight * (innerWidth < 860 && list[0].parentNode.id === 'svc' ? .62 : .5);
    list.forEach((e, i) => { const b = e.getBoundingClientRect(), d = Math.abs((b.top + b.bottom) / 2 - y); if (d < best) { best = d; n = i; } });
    list.forEach((e, i) => e.classList.toggle('lit', i === n)); if (list[0].parentNode.id === 'svc') [...$('#pics').children].forEach((e, i) => e.classList.toggle('lit', i === n));
  }
}
addEventListener('scroll', lit, { passive: true }); addEventListener('resize', lit);

const from = $('#from'), C = ROUTES.flatMap(r => r[4].map(c => [c, r])).sort((a, b) => a[0].localeCompare(b[0]));
from.append(...C.map(([c]) => el('option', '', c))); from.value = 'Italy';
function answer() {
  const r = C.find(c => c[0] === from.value)[1], a = $('#answer');
  a.replaceChildren(r[2] == null ? el('b', 'ask', 'On') : el('b', '', days(r).replace(' days', '')), ' ', el('em', '', r[2] == null ? 'request' : 'days'));
  const port = r[1].startsWith('Via') ? r[1] : 'Loading at ' + r[0]; a.append(el('small', '', (r[2] == null ? '' : 'to Alexandria. ') + port + '.'));
}
from.addEventListener('change', answer); answer();
for (const p of ['Istanbul', 'Genoa', 'Barcelona', 'Castellón', 'Nhava Sheva', 'Hamburg', 'Shanghai', 'Ningbo', 'Qingdao', 'Hong Kong', 'Guangzhou', 'Shenzhen', 'Singapore', 'Ho Chi Minh', 'Bangkok', 'Port Klang', 'Manila']) { const o = el('option'); o.value = p; $('#ports').append(o); }

/* ---------- space slider ---------- */
const cbm = $('#cbm'), box = $('#box');
for (let i = 0; i < 28; i++) box.append(el('i'));
function space() {
  const v = +cbm.value; $('#cbmout').textContent = v; cbm.style.setProperty('--p', (v - 1) / 27 * 100 + '%');
  [...box.children].forEach((c, i) => c.classList.toggle('me', i >= 28 - v));
  $('#cbmtext').textContent = v <= 14 ? `You use about ${Math.round(v / 28 * 100)}% of a 20-foot container and pay only for the space you book. Other shippers fill the rest.`
    : 'At this volume a full container may cost about the same. Ask us to compare both before you book.';
}
cbm.addEventListener('input', space); space();
$('#cbmgo').addEventListener('click', () => { $('#q-cbm').value = cbm.value; $('#q-cbm').dispatchEvent(new Event('input', { bubbles: true })); });

/* ---------- pages ---------- */
const views = $$('[data-view]'), top_ = $('#top');
let view = '';
function route() {
  const h = location.hash.slice(1), v = views.some(x => x.dataset.view === h) ? h : 'home';
  if (v !== view) {
    view = v; views.forEach(x => x.hidden = x.dataset.view !== v);
    $$('#nav a').forEach(a => a.hash === '#' + v ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  }
  menu(false); scrollTo({ top: 0, behavior: 'instant' }); lit(); restart();
}
function menu(o) { top_.classList.toggle('open', o); $('#menu').setAttribute('aria-expanded', o); $('#menu').setAttribute('aria-label', o ? 'Close menu' : 'Open menu'); }
$('#menu').addEventListener('click', () => menu(!top_.classList.contains('open')));
addEventListener('keydown', e => e.key === 'Escape' && menu(false));
document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (a && e.detail) a.blur(); if (a && a.hash === location.hash) { e.preventDefault(); route(); } });

/* ---------- 3D story: frames moved by scrolling ---------- */
const N = 390, END = 780, story = $('#story'), cv = $('#film');
const small = Math.min(screen.width, innerWidth) <= 700;
const lo = Array(N), hi = Array(N), gone = Array(N), sharp = new Map(), busy = new Set();
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
let seenGoal = 0, cur = 0, goal = 0, way = 1, vel = 0, moved = 0, W = 0, H = 0, raf = 0, last = 0;
const url = i => 'd/' + String(i + 1).padStart(4, '0') + '.webp?v=6';

// Nothing waits for a download: the opening picture is written into this file, and the page can be scrolled at once.
// d/ holds the story in full HD. It starts downloading at once, from where the visitor is and in the direction they scroll, and is always what is shown when it is there.
// p/ holds the whole story in light pictures (13 packs of 30): only a safety net, for a place whose HD picture has not arrived yet.
const bytes = b => { if (Uint8Array.fromBase64) return Uint8Array.fromBase64(b); const t = atob(b), a = new Uint8Array(t.length); for (let i = 0; i < a.length; i++) a[i] = t.charCodeAt(i); return a; };
const pic = b => new Blob([bytes(b)], { type: 'image/webp' });
lo[0] = pic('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');
const pause = ms => new Promise(r => setTimeout(r, ms));
async function get(u, kind) { for (let t = 0; t < 4; t++) { try { const r = await fetch(u); if (r.ok) return await r[kind](); } catch { } await pause(300 * (t + 1)); } }
async function sharpOne(i) { const b = await get(url(i), 'blob'); if (b) { hi[i] = b; gone[i] = false; wake(); } }
async function load() {
  const asked = new Set(); let k = 0, light = 3;
  const net = Promise.all([0, 1, 2].map(async w => {
    if (w) while (!lo[1] && !gone[1]) await pause(30); // the start of the story comes first
    while (k < 13) { const n = k++, list = await get('p/' + n + '.json?v=6', 'json'); for (let q = 0; q < 30; q++) if (list) lo[n * 30 + q] = pic(list[q]); else gone[n * 30 + q] = !hi[n * 30 + q]; wake(); }
    light--;
  }));
  flows().then(mids);
  if (small) { // phones: 10 packs of 39 pictures in story order, each stretch turns sharp as it arrives; the stretch being looked at comes first
    const left = new Set([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]); if (net) await Promise.race([net, pause(2500)]);
    while (left.size) { const c = Math.min(9, Math.floor((cur + 8) / 39)), n = [...left].sort((a, b) => Math.abs(a - c - .1) - Math.abs(b - c - .1))[0]; left.delete(n); const list = await get('m/' + n + '.json?v=6', 'json'); if (list) { list.forEach((b, q) => { hi[n * 39 + q] = pic(b); }); wake(); } }
    return;
  }
  const next = () => { const c = Math.max(0, Math.min(N - 1, Math.round(cur + vel * (hi[Math.min(N - 1, Math.round(cur) + 6)] ? .2 : 1.3)))); // aim at where the visitor will be when it arrives
    for (let d = 0; d < N; d++) for (const i of [c + d * way, c - (d >> 2) * way]) if (i >= 0 && i < N && !asked.has(i)) { asked.add(i); return i; } return -1; };
  await Promise.all(Array.from({ length: 14 }, async (_, w) => { while (w > 2 && light) await pause(40); for (let i; (i = next()) >= 0;) await sharpOne(i); }));
}
// A picture is ready when its best available version is prepared.
const ready = i => { const b = sharp.get(i); return b && (b.full || !hi[i]); };
async function decode(i) {
  if (i < 0 || i >= N || busy.has(i) || busy.size > 7 || ready(i)) return;
  const src = hi[i] || lo[i]; if (!src) return;
  busy.add(i);
  try { const b = await createImageBitmap(src), old = sharp.get(i); b.full = src === hi[i]; sharp.set(i, b); if (old) old.close(); } catch { if (src === hi[i]) hi[i] = null; else lo[i] = null; if (!hi[i] && !lo[i]) gone[i] = true; }
  busy.delete(i); wake();
}
// f/ holds, for every two neighbouring pictures, where each part of them is at the moment half way (measured on the real frame in between).
// With it the graphics chip draws any moment in between, so slow scrolling and the end of a scroll glide instead of stepping.
const flow = Array(N), FW = 144, FH = 81;
async function flows() {
  if (typeof DecompressionStream === 'undefined') return;
  const left = new Set(Array(26).keys());
  await Promise.all([0, 1].map(async () => { while (left.size) { // a stretch gets its motion as soon as its pictures are in, nearest first
    const c = (cur + 5 * way) / 15 - .5, all = hi.every(Boolean), n = [...left].sort((a, b) => Math.abs(a - c) - Math.abs(b - c)).find(n => { if (all) return true; for (let q = n * 15; q < Math.min(N, n * 15 + 16); q++) if (!hi[q]) return false; return true; });
    if (n === undefined) { await pause(80); continue; } left.delete(n);
    const t = await get('f/' + n + '.json?v=6', 'json'); if (!t) continue;
    try {
      const z = new Int8Array(await new Response(new Blob([bytes(t)]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer()), P = FW * FH;
      for (let q = 0; q * P * 4 < z.length; q++) {
        const o = new Float32Array(P * 4); // stored as differences between neighbours, square-rooted; turned into parts of the picture's size
        for (let c = 0; c < 4; c++) for (let y = 0, k = 0; y < FH; y++) for (let x = 0, v = 0; x < FW; x++, k++) { v = (v + z[(q * 4 + c) * P + k]) << 24 >> 24; o[k * 4 + c] = v * Math.abs(v) / 25 / (c & 1 ? 540 : 960); }
        flow[n * 15 + q] = o;
      }
    } catch { } wake();
  } }));
}
// e/ holds the real picture half way between every two, for computers: it comes last and makes slow scrolling exact.
const mid = Array(N), midB = new Map(), midBusy = new Set();
async function mids() {
  if (small || !U || navigator.connection?.saveData) return; const left = new Set(Array(39).keys());
  await Promise.all([0, 1, 2].map(async () => { while (left.size) {
    const c = cur / 10 - .5, n = [...left].sort((a, b) => Math.abs(a - c) - Math.abs(b - c))[0]; left.delete(n);
    const list = await get('e/' + n + '.json?v=6', 'json'); if (list) list.forEach((b, q) => { mid[n * 10 + q] = pic(b); }); await pause(30);
  } }));
}
async function decodeMid(i) {
  if (!mid[i] || midB.has(i) || midBusy.has(i) || midBusy.size > 2) return;
  midBusy.add(i); try { midB.set(i, await createImageBitmap(mid[i])); } catch { mid[i] = null; } midBusy.delete(i);
}
function size() {
  const r = Math.min(devicePixelRatio || 1, 2), b = $('#stage').getBoundingClientRect(); if (!b.width) return;
  W = b.width; H = b.height; cv.width = Math.round(Math.min(W * r, 3200)); cv.height = Math.round(cv.width * H / W); phone(); wake();
}
// Text and picture never share space. Where the blue container is in the picture: [frame, left, right] as parts of the picture's width.
const BOX = [[1, .262, .77], [17, .243, .74], [33, .216, .745], [65, .208, .762], [81, .235, .74], [97, .30, .70], [129, .295, .72], [177, .272, .795], [209, .257, .78], [241, .243, .77], [270, .228, .86], [305, .21, .86], [337, .192, .86], [369, .18, .82], [401, .178, .835], [433, .187, .87], [449, .197, .888], [465, .207, .835], [497, .239, .765], [529, .272, .735], [561, .309, .705], [593, .353, .693], [625, .376, .62], [657, .406, .62], [689, .45, .637], [721, .463, .625], [780, .44, .59]];
const tallQ = matchMedia('(max-aspect-ratio:6/5)');
let P = null, S = null;
function phone() {
  const all = $$('.beat'), foot = $('.hero .foot'), set = (e, v) => { e.style.top = v; };
  P = S = null; if (!tallQ.matches) return side(all, foot);
  // Tall screens: title, picture and text are stacked, measured from the real text heights.
  const hero = all.shift(), end = $('.beat.end'), top = 66, low = H - 58, drift = H * .035; set(hero, '');
  const ho = hero.offsetTop, ht = $('h1', hero).offsetHeight, fh = foot.offsetHeight;
  const th = Math.max(...all.filter(e => e !== end).map(e => e.offsetHeight)), eh = end.offsetHeight;
  const h = Math.min(W * .78, (low - top - th - drift - 8) / .95, (H - 16 - top - eh - 10) / .97, (low - ho - ht - fh - drift - 24) / .55);
  const mid = top + Math.max(0, low - top - h * .95 - 8 - drift - th) * .42, last = top + Math.max(0, H - 16 - top - h * .97 - 10 - eh) * .42;
  const open = ho + ht + 10 - h * .27 + Math.max(0, low - ho - ht - fh - drift - 24 - h * .55) * .4;
  P = { h, mid, last, open };
  for (const e of all) set(e, (e === end ? last + h * .97 + 10 : mid + h * .95 + 8) + 'px'); set(foot, open + h * .82 + 14 - ho + 'px');
}
// Wide screens: text in a column on the left, and the picture slides (or shrinks a little) so the container always starts to the right of it.
function side(all, foot) {
  foot.style.top = ''; const gap = Math.max(18, W * .022), edge = W * .02, base = Math.min(Math.max(W, H * 16 / 9), H * 2.2), n = 157;
  const right = all.map(e => { const eh = e.offsetHeight; e.style.top = Math.max(76, e.matches('.high:not(.end)') ? H * .17 : (H - eh) / 2 + 24 - H * (e.matches('.hero') ? .09 : .05)) + 'px'; return e.offsetLeft + e.offsetWidth + gap; });
  const need = f => { let t = 0; beats.forEach(([, a, b], i) => { if (f >= a - 14 && f <= b + 14) t = Math.max(t, right[i]); }); return t; };
  const F = Array.from({ length: n }, (_, i) => i * 5), grow = (v, pick) => v.map((_, i) => pick(...v.slice(Math.max(0, i - 8), i + 9))), soft = v => { for (let k = 0; k < 2; k++) v = v.map((_, i) => { const p = v.slice(Math.max(0, i - 4), i + 5); return p.reduce((a, b) => a + b) / p.length; }); return v; };
  const w = soft(grow(F.map(f => { const t = need(f); return t ? Math.min(base, (W - t - edge) / (at(BOX, f, 2) - at(BOX, f, 1))) : base; }), Math.min));
  const x = soft(grow(F.map((f, i) => { const c = (W - w[i]) / 2, t = need(f); return t ? Math.max(c, t - at(BOX, f, 1) * w[i]) : c; }), Math.max));
  S = f => { const p = Math.max(0, Math.min(n - 1.001, f / 5)), i = p | 0, u = p - i, q = v => v[i] + (v[i + 1] - v[i]) * u, ww = q(w), hh = ww * 9 / 16; return [q(x), hh < H ? H - hh : (H - hh) / 2, ww, hh]; };
}
story.where = f => { const [x, y, w, h] = place(f); return [x + at(BOX, f, 1) * w, x + at(BOX, f, 2) * w, y, h]; }; // for checks
const ease = (f, a, b) => { const u = Math.max(0, Math.min(1, (f - a) / (b - a))); return u * u * (3 - 2 * u); };
// Where the container is in the picture, so phones can follow it: [frame, x]
const FOCUS = [[1, .52], [70, .46], [130, .52], [190, .53], [280, .54], [322, .50], [352, .50], [385, .51], [430, .52], [488, .5], [546, .5], [590, .5], [625, .5], [640, .5], [700, .52], [780, .52]];
const at = (T, f, k = 1) => { if (f <= T[0][0]) return T[0][k]; for (let i = 1; i < T.length; i++) if (f <= T[i][0]) { const a = T[i - 1], b = T[i], u = (f - a[0]) / (b[0] - a[0]); return a[k] + (b[k] - a[k]) * u; } return T.at(-1)[k]; };
function place(f) {
  if (!P && !S) phone(); if (S) return S(f);
  const h = P.h, w = h * 16 / 9; return [w < W ? (W - w) / 2 : Math.min(0, Math.max(W - w, W / 2 - at(FOCUS, f) * w)), P.open + (P.mid - P.open) * ease(f, 88, 125) + (P.last - P.mid) * ease(f, 655, 690), w, h];
}
function best(i) {
  if (sharp.has(i)) return [sharp.get(i), i];
  let b = null, bd = 1e9; for (const [k, v] of sharp) { const d = Math.abs(k - i); if (d < bd) { bd = d; b = [v, k]; } }
  return b;
}
const VS = `#version 300 es
in vec2 p; void main() { gl_Position = vec4(p, 0., 1.); }`;
const FS = `#version 300 es
precision highp float; uniform sampler2D A, B, C, M; uniform vec4 R; uniform vec2 V, Z; uniform float s, t, tall, up, half_; out vec4 o;
vec3 cub(sampler2D T, vec2 u) { // sharp enlarging for screens with more pixels than the picture
  vec2 q = u * Z, c = floor(q - .5) + .5, f = q - c, a = f * (-.5 + f * (1. - .5 * f)), b = 1. + f * f * (-2.5 + 1.5 * f), d = f * (.5 + f * (2. - 1.5 * f)), e = f * f * (-.5 + .5 * f), m = b + d, x = d / m;
  vec2 p0 = (c - 1.) / Z, p1 = (c + x) / Z, p2 = (c + 2.) / Z;
  return clamp((texture(T, vec2(p1.x, p0.y)).rgb * a.y + texture(T, vec2(p1.x, p2.y)).rgb * e.y + texture(T, p1).rgb * m.y) * m.x + texture(T, vec2(p0.x, p1.y)).rgb * a.x * m.y + texture(T, vec2(p2.x, p1.y)).rgb * e.x * m.y
    + (a.x * a.y + a.x * e.y + e.x * a.y + e.x * e.y) * texture(T, p1).rgb, 0., 1.);
}
vec3 px(sampler2D T, vec2 u) { u = clamp(u, 1. / Z, 1. - 1. / Z); return up > .5 ? cub(T, u) : texture(T, u).rgb; }
void main() {
  vec2 P = vec2(gl_FragCoord.x, V.y - gl_FragCoord.y) / s, u = (P - R.xy) / R.zw; float k = 1.;
  if (tall > .5) { k = clamp(u.y / .16, 0., 1.) * clamp((1. - u.y) / .16, 0., 1.); if (k <= 0.) { o = vec4(0.); return; } }
  u = clamp(u, 0., 1.); vec3 c;
  if (t <= 0.) c = px(A, u); else {
    // Always one HD picture, moved a little (averaging two would soften it): the nearest of the two, or of three when the half-way picture is there.
    vec4 m = texture(M, u); float p = half_ > .5 ? .25 : .5, q = 1. - p, e = .07;
    vec3 a = t < p + e ? px(A, u + m.xy * 2. * t) : vec3(0.), b = t > q - e ? px(B, u + m.zw * 2. * (1. - t)) : vec3(0.);
    if (half_ < .5) c = mix(a, b, smoothstep(p - e, p + e, t)); else {
      vec3 h = t > p - e && t < q + e ? px(C, u - (t < .5 ? m.xy * (1. - 2. * t) : m.zw * (2. * t - 1.))) : vec3(0.);
      c = mix(mix(a, h, smoothstep(p - e, p + e, t)), b, smoothstep(q - e, q + e, t));
    }
  }
  o = vec4(c * k, k);
}`;
let g = null, U = null, tex = [], flowTex = null, flowAt = -1;
function setup() {
  g = cv.getContext('webgl2', { alpha: true, antialias: false, depth: false, powerPreference: 'high-performance' }); tex = []; flowAt = -1; U = null; if (!g) { g = cv.getContext('2d'); return; }
  const pr = g.createProgram(); for (const [k, src] of [[g.VERTEX_SHADER, VS], [g.FRAGMENT_SHADER, FS]]) { const h = g.createShader(k); g.shaderSource(h, src); g.compileShader(h); g.attachShader(pr, h); }
  g.bindAttribLocation(pr, 0, 'p'); g.linkProgram(pr); g.useProgram(pr);
  g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
  U = Object.fromEntries(['A', 'B', 'C', 'half_', 'M', 'R', 'V', 'Z', 's', 't', 'tall', 'up'].map(n => [n, g.getUniformLocation(pr, n)])); g.uniform1i(U.M, 7);
  const make = () => { const x = g.createTexture(); g.bindTexture(g.TEXTURE_2D, x); for (const [k, v] of [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, k, v); return x; };
  for (let k = 0; k < 7; k++) { g.activeTexture(g.TEXTURE0 + k); tex.push({ x: make(), unit: k, b: null, w: 0, h: 0, used: 0 }); }
  g.activeTexture(g.TEXTURE7); flowTex = make();
}
cv.addEventListener('webglcontextlost', e => e.preventDefault()); cv.addEventListener('webglcontextrestored', () => { setup(); wake(); });
let clock = 0, sent = 0, stepAt = -1, stepMid = false;
// Hands a picture to the graphics chip (once), and says which slot it is in.
function slot(b) {
  let q = tex.find(x => x.b === b); if (!q) {
    q = tex.reduce((a, x) => x.used < a.used ? x : a); g.activeTexture(g.TEXTURE0 + q.unit); sent++;
    if (q.w === b.width && q.h === b.height) g.texSubImage2D(g.TEXTURE_2D, 0, 0, 0, g.RGBA, g.UNSIGNED_BYTE, b); else { g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, b); q.w = b.width; q.h = b.height; }
    q.b = b;
  }
  q.used = ++clock; return q.unit;
}
function draw(at_) {
  let i = Math.floor(at_ + 1e-4), t = at_ - i; if (t < .004) t = 0;
  let a = sharp.get(i), b = t ? sharp.get(i + 1) : null, f = at_;
  if (!a || (t && (!b || !flow[i] || !U))) { const p = best(Math.round(at_)); if (!p) return; a = p[0]; t = 0; }
  const s = cv.width / W, [x, y, w, h] = place(f * 2 + 1);
  if (!U) { // no WebGL: whole pictures only
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); g.setTransform(s, 0, 0, s, 0, 0); g.imageSmoothingQuality = 'high';
    g.drawImage(a, x, y, w, h);
  // Where the picture ends before the screen does, its soft studio background simply carries on.
  const bw = a.width, bh = a.height, L = x > 0, R = x + w < W;
  if (L) g.drawImage(a, 0, 0, 2, bh, 0, y, x + 1, h); if (R) g.drawImage(a, bw - 2, 0, 2, bh, x + w - 1, y, W - x - w + 1, h);
  if (S) for (const [sy, dy, dh] of [[0, 0, y + 1], [bh - 2, y + h - 1, H - y - h + 1]]) if (dh > 1.5) { g.drawImage(a, 0, sy, bw, 2, x, dy, w, dh); if (L) g.drawImage(a, 0, sy, 2, 2, 0, dy, x + 1, dh); if (R) g.drawImage(a, bw - 2, sy, 2, 2, x + w - 1, dy, W - x - w + 1, dh); }
  if (P) { // melt the picture's top and bottom edges into the page on tall screens
    g.globalCompositeOperation = 'destination-out';
    for (const [m, n] of [[y, y + h * .16], [y + h, y + h * .84]]) { const q = g.createLinearGradient(0, m, 0, n); q.addColorStop(0, '#000'); q.addColorStop(1, 'transparent'); g.fillStyle = q; g.fillRect(0, Math.min(m, n) - 1, W, h * .16 + 2); }
    g.globalCompositeOperation = 'source-over';
  }
    return;
  }
  sent = 0; g.uniform1i(U.A, slot(a)); g.uniform1i(U.B, t ? slot(b) : tex.find(q => q.b === a).unit);
  // Use the half-way picture for a whole step or not at all, so nothing switches in the middle of a movement.
  if (stepAt !== i || t < .15 || t > .85) { stepAt = i; stepMid = !!midB.get(i); } const half = t && stepMid ? midB.get(i) : null;
  g.uniform1i(U.C, half ? slot(half) : tex.find(q => q.b === a).unit); g.uniform1f(U.half_, half ? 1 : 0);
  if (t && flowAt !== i) { g.activeTexture(g.TEXTURE7); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA16F, FW, FH, 0, g.RGBA, g.FLOAT, flow[i]); flowAt = i; }
  g.viewport(0, 0, cv.width, cv.height); g.uniform4f(U.R, x, y, w, h); g.uniform2f(U.V, cv.width, cv.height); g.uniform2f(U.Z, a.width, a.height); g.uniform1f(U.s, s); g.uniform1f(U.t, t); g.uniform1f(U.tall, P ? 1 : 0); g.uniform1f(U.up, w * s > a.width * 1.02 ? 1 : 0);
  g.drawArrays(g.TRIANGLES, 0, 3);
  // Send the next picture ahead of time, in a frame that had nothing else to send.
  if (!sent) { const n = sharp.get(way > 0 ? i + 2 : i - 1); if (n?.full) slot(n); const e = Math.abs(vel) < 45 && midB.get(i + way); if (e && !sent) slot(e); }
}
setup();
const beats = $$('.beat').map(e => {
  const t = $('h1,h2', e); t.setAttribute('aria-label', t.textContent); let n = 0;
  t.replaceChildren(...t.innerHTML.split('<br>').flatMap((line, k) => [...(k ? [el('br')] : []), ...line.trim().split(' ').flatMap(x => { const w = el('span', 'w'), m = x.match(/^<em>(.*)<\/em>$/), i = m ? el('span') : el('span', '', x); if (m) i.append(el('em', '', m[1])); w.setAttribute('aria-hidden', 'true'); i.style.setProperty('--i', n++); w.append(i); return [w, ' ']; })]));
  e.classList.add('pre'); return [e, +e.dataset.in, +e.dataset.out];
});
const PA = [[318, .455, .425], [352, .505, .455], [385, .555, .445], [430, .60, .43]], PB = [[318, .10, .37], [352, .245, .385], [385, .235, .375], [430, .25, .36]];
const ramp = (f, a, b, d) => Math.max(0, Math.min(1, (f - a) / d, (b - f) / d));
function words(f) {
  for (const [e, a, b] of beats) {
    const on = f >= a && f <= b;
    if (f > a - 40 && f < b + 40 && !calm) { // the text travels up the page with the scroll
      const s = Math.max(a, 1), c = e.classList, tall = !!P, end = c.contains('end'), k = Math.max(0, Math.min(end ? 1 : 1.2, (f - s) / (Math.min(b, 740) - s)));
      const go = (o, from, to) => { o.style.transform = `translate3d(0,${((from + (to - from) * k) * H / 100).toFixed(1)}px,0)`; };
      if (tall) c.contains('hero') ? go($('.foot', e), 3.5, 0) : go(e, end ? 0 : 3.5, 0); else go(e, c.contains('hero') ? 0 : 5, end ? 0 : -5);
    }
    if (on === e.classList.contains('on')) continue;
    if (on) { e.classList.add('pre'); e.offsetWidth; e.classList.remove('pre'); }
    e.classList.toggle('on', on);
  }
  $('#skipstory').classList.toggle('off', f > 676);
  const [x, y, w, h] = place(f), o = ramp(f, 330, 424, 12);
  for (const [e, P, l] of [[$('#pinA'), PA, .15], [$('#pinB'), PB, .095]]) { e.style.setProperty('--l', l * h + 'px'); e.style.opacity = o; const X = x + at(P, f, 1) * w, k = Math.max(0, (e.hw || (e.hw = e.offsetWidth / 2)) + 12 - X); e.style.setProperty('--k', k + 'px'); e.style.transform = `translate(${X + k}px,${y + at(P, f, 2) * h}px) translate(-50%,-100%)`; }
}
function tick(t) {
  raf = 0; top_.classList.toggle('solid', view !== 'home' ? scrollY > 8 : scrollY > story.offsetHeight - innerHeight + 30);
  if (view !== 'home' || !W) return;
  const span = story.offsetHeight - innerHeight; goal = Math.max(0, Math.min(1, scrollY / span)) * (N - 1);
  if (goal !== seenGoal) { seenGoal = goal; moved = t; }
  const dt = (last ? Math.max(1, Math.min(50, t - last)) : 16) / 1000; last = t;
  // When the visitor stops scrolling, come to rest exactly on a whole, untouched HD picture.
  const aim = t - moved > 90 ? Math.round(goal) : goal; if (aim !== cur) way = aim > cur ? 1 : -1;
  if (calm) { cur = Math.round(goal); vel = 0; } else {
    // How far ahead is prepared: the glide slows down gently when little is ready, and never jumps or halts.
    const base = way > 0 ? Math.floor(cur) : Math.ceil(cur); let any = 0, full = 0, k = 1;
    for (; k < 25; k++) { const j = base + k * way; if (j < 0 || j >= N) { any = full = 99; break; } if (!sharp.has(j) && !gone[j]) break; any = k; if (full === k - 1 && (ready(j) && sharp.get(j)?.full)) full = k; }
    const part = Math.abs(cur - base), top = Math.max(8, Math.min(110, Math.max((full - part) * 9, Math.min(30, (any - part) * 9))));
    // A damped spring: speed always changes smoothly, at the start, on the way and at the end.
    const T = .13, w = 2 / T, x = w * dt, e = 1 / (1 + x + .48 * x * x + .235 * x * x * x), d = Math.max(-top * T, Math.min(top * T, cur - aim)), to = cur - d, m = (vel + w * d) * dt;
    vel = (vel - w * m) * e; let next = to + (d + m) * e;
    if ((aim - cur) * (next - aim) > 0) { next = aim; vel = 0; }
    if (any < 99) { const end = base + any * way; if ((next - end) * way > 0) { next = end; vel *= .5; } }
    if (Math.abs(aim - next) < .003 && Math.abs(vel) < .2) { next = aim; vel = 0; }
    cur = Math.max(0, Math.min(N - 1, next));
  }
  const i = Math.round(cur);
  if (scrollY < story.offsetHeight) {
    for (const k of sharp.keys()) { const d = (k - i) * way; if (d > 27 || d < -8) { sharp.get(k).close(); sharp.delete(k); } }
    for (let k = 0; k < 24; k++) { if (hi[i + k * way] || k < 12) decode(i + k * way); if (k < 6) decode(i - k * way); }
    if (mid.length && Math.abs(vel) < 45) for (let k = 0; k < 5; k++) decodeMid(Math.floor(cur) + k * way);
    for (const k of midB.keys()) { const d = (k - i) * way; if (d > 8 || d < -4) { midB.get(k).close(); midB.delete(k); } }
    draw(cur); words(cur * 2 + 1);
  }
  if ((cur !== aim || (aim !== Math.round(goal) && !calm)) && scrollY < story.offsetHeight + innerHeight) wake(); else { last = 0; vel = 0; }
}
// Back on the home page: always start the story from its first picture.
function restart() {
  if (view !== 'home') return;
  cur = goal = vel = 0; last = 0; for (const [e] of beats) { e.classList.remove('on'); e.classList.add('pre'); } size(); wake();
}
function wake() { if (!raf) raf = requestAnimationFrame(tick); }
addEventListener('scroll', wake, { passive: true }); addEventListener('resize', size); document.fonts?.ready.then(size);
$('#skipstory').addEventListener('click', () => { cur = goal = N - 1; vel = 0; scrollTo({ top: story.offsetHeight, behavior: 'instant' }); });

/* ---------- film: silent loop, plays only while it is on screen ---------- */
{
  const f = $('#lclfilm'), v = $('video', f), b = $('#filmbtn'), END = 62.7; let seen = false, off = calm, back = false;
  const run = () => { b.textContent = off ? 'Play film' : 'Pause film'; if (seen && !off) { if (!v.src) v.src = 'film.mp4'; v.play().catch(() => { off = true; b.textContent = 'Play film'; }); } else v.pause(); };
  // The first picture lies underneath: near the end the film dissolves into it, then starts again, so there is no black gap.
  v.addEventListener('timeupdate', () => { if (v.currentTime >= END && !back) { back = true; f.classList.remove('on'); setTimeout(() => { v.currentTime = 0; v.play().catch(() => { }); }, 640); } });
  v.addEventListener('ended', () => { v.currentTime = 0; run(); });
  v.addEventListener('seeked', () => { back = false; f.classList.add('on'); });
  v.addEventListener('playing', () => { if (!back) f.classList.add('on'); });
  b.addEventListener('click', () => { off = !off; run(); });
  new IntersectionObserver(e => { seen = e[0].isIntersecting; if (seen) f.style.backgroundImage = 'url(film.jpg)'; run(); }, { rootMargin: '150px' }).observe(f);
}

/* ---------- forms ---------- */
// On the live host, put the form service's address here and requests are sent straight from the page.
// Until then the visitor gets the finished message to send from their own email.
const SEND = { 'pricing@neu-box.com': '', 'general@neu-box.com': '' };
function form(f, done, to, build) {
  const err = $('.err', f), btn = $('button[type=submit]', f);
  f.addEventListener('submit', async e => {
    e.preventDefault(); const bad = $$('input,select,textarea', f).filter(i => { const b = !i.checkValidity(); i.setAttribute('aria-invalid', b); return b; });
    err.textContent = bad.length ? 'Please check: ' + bad.map(i => i.labels[0].textContent.trim().toLowerCase().replace('?', '')).join(', ') + '.' : '';
    if (bad.length) return bad[0].focus();
    const [subject, rows] = build(), text = rows.filter(x => x[1]).map(x => x[0] + ': ' + x[1]).join('\n'), email = $('input[type=email]', f).value.trim();
    done.replaceChildren();
    if (SEND[to]) {
      btn.disabled = true; let ok = false;
      try { ok = (await fetch(SEND[to], { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ _subject: subject, email, message: text }) })).ok; } catch { }
      btn.disabled = false; if (!ok) { err.textContent = 'This could not be sent. Please try again, or email ' + to + '.'; return; }
      done.append(el('h2', '', 'Sent. Thank you'), el('p', '', 'We will reply to ' + email + '.')); f.reset();
    } else {
      const a = el('a', 'btn', 'Open in email'), c = el('button', 'lnk', 'Copy the text'), b = el('button', 'lnk', 'Change something'), row = el('p', 'acts'), pre = el('pre', '', text), p = el('p', '', 'It has not been sent yet. Email it to ' + to + ':');
      a.href = 'mailto:' + to + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(text);
      c.type = b.type = 'button'; b.onclick = () => { f.hidden = false; done.hidden = true; };
      c.onclick = async () => { try { await navigator.clipboard.writeText(text); c.textContent = 'Copied'; } catch { c.textContent = 'Select the text above to copy it'; } };
      row.append(a, c, b); done.append(el('h2', '', 'Your message is ready to send'), p, pre, row);
    }
    f.hidden = true; done.hidden = false; done.focus();
  });
}
const val = id => $('#' + id).value.trim(), yes = id => $('#' + id).checked ? 'Yes' : 'No';
form($('#qf'), $('#qdone'), 'pricing@neu-box.com', () => ['LCL quote request: ' + val('q-origin') + ' to Alexandria', [
  ['Origin', val('q-origin')], ['Destination', 'Alexandria'], ['Cargo', val('q-goods')], ['Volume', val('q-cbm') + ' m³'], ['Weight', val('q-kg') && val('q-kg') + ' kg'], ['Packages', val('q-pk')], ['Ready date', val('q-ready')], ['Incoterm', val('q-inco')],
  ['Stackable', yes('q-stack')], ['Dangerous goods', yes('q-dg')], ['Customs help', yes('q-cus')], ['Name', val('q-name')], ['Company', val('q-co')], ['Email', val('q-email')], ['Mobile', val('q-tel')]]]);
form($('#cf'), $('#cdone'), 'general@neu-box.com', () => ['Website message from ' + val('c-name'), [['Name', val('c-name')], ['Email', val('c-email')], ['Phone', val('c-tel')], ['Message', val('c-msg')]]]);

addEventListener('hashchange', route); route(); size();
load();
}
