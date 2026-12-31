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
// "45 – 50": the dash gets air on both sides, in every size.
const range = (e, t) => { const [a, b] = t.split('–'); e.textContent = ''; e.append(...(b ? [a, el('i', 'dash', '–'), b] : [a])); return e; };
const days = r => r[2] == null ? 'On request' : (r[2] === r[3] ? r[2] : r[2] + '–' + r[3]) + ' days';
function bars(box, list) {
  for (const r of list) {
    const d = el('div', 'bar'), b = el('b', '', r[0]), s = el('span'), i = el('i');
    b.append(el('small', '', r[1])); i.style.width = (r[3] || 0) / 50 * 100 + '%'; s.append(i); d.append(b, s, range(el('em'), days(r))); box.append(d);
  }
}
bars($('#homebars'), [ROUTES[0], ROUTES[1], ROUTES[2], ROUTES[4], ROUTES[5], ROUTES[6]]);
bars($('#allbars'), ROUTES);
// Each service has its own moment from the 3D story beside it (picture number in d/).
SERVICES.forEach(([h, p], i) => { const d = el('div'); d.append(el('h2', '', h), el('p', '', p)); $('#svc').append(d); const m = el('i'); m.style.cssText = `--n:${i % 4};--p:${i};--a:url(a/services-${i < 4 ? 1 : 2}.webp)`; $('#pics').append(m); });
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
  a.replaceChildren(r[2] == null ? el('b', 'ask', 'On') : range(el('b'), days(r).replace(' days', '')), ' ', el('em', '', r[2] == null ? 'request' : 'days'));
  const port = r[1].startsWith('Via') ? r[1] : 'Loading at ' + r[0]; a.append(el('small', '', (r[2] == null ? '' : 'to Alexandria. ') + port + '.'));
}
from.addEventListener('change', answer); answer();
// Chosen with a mouse or finger: no focus frame stays behind. With the keyboard it stays, so the place is not lost.
{ let tap = false; from.addEventListener('pointerdown', () => { tap = true; from.classList.add('tap'); }); from.addEventListener('keydown', () => { tap = false; from.classList.remove('tap'); }); from.addEventListener('blur', () => from.classList.remove('tap')); from.addEventListener('change', () => { if (tap) from.blur(); tap = false; }); }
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

/* ---------- media page: a photo opens large, with arrows, keys and swipe ---------- */
const look = $('#look'), shots = $$('.shots button'); let shot = 0;
function enlarge(n) {
  shot = (n + shots.length) % shots.length; const i = shots[shot].firstElementChild, b = look.firstElementChild;
  b.src = i.src; b.alt = i.alt; b.nextElementSibling.textContent = shots[shot].nextElementSibling.textContent; if (!look.open) look.showModal();
}
shots.forEach((b, n) => b.addEventListener('click', () => enlarge(n)));
look.addEventListener('click', e => { const c = e.target.className; c === 'b' ? enlarge(shot - 1) : c === 'f' ? enlarge(shot + 1) : e.target.tagName !== 'IMG' && look.close(); });
look.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') enlarge(shot - 1); if (e.key === 'ArrowRight') enlarge(shot + 1); });
let swipe = 0; look.addEventListener('touchstart', e => { swipe = e.touches[0].clientX; }, { passive: true });
look.addEventListener('touchend', e => { const d = e.changedTouches[0].clientX - swipe; if (Math.abs(d) > 50) enlarge(shot + (d < 0 ? 1 : -1)); });
addEventListener('hashchange', () => look.open && look.close());

/* ---------- 3D story: frames moved by scrolling ---------- */
const N = 390, END = 780, story = $('#story'), cv = $('#film');
const small = Math.min(screen.width, innerWidth) <= 700;
const lo = Array(N), hi = Array(N), gone = Array(N), sharp = new Map(), busy = new Set();
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
let seenGoal = 0, cur = 0, goal = 0, way = 1, vel = 0, moved = 0, W = 0, H = 0, raf = 0, last = 0;
const url = i => 'd/' + String(i + 1).padStart(4, '0') + '.webp?v=7';

// Nothing waits for a download: the opening picture is written into this file, and the page can be scrolled at once.
// d/ holds the story in full HD. It starts downloading at once, from where the visitor is and in the direction they scroll, and is always what is shown when it is there.
// p/ holds the whole story in light pictures (13 packs of 30), and d/ in separate full HD ones: both only for browsers that cannot unpack the video in v/.
const bytes = b => { if (Uint8Array.fromBase64) return Uint8Array.fromBase64(b); const t = atob(b), a = new Uint8Array(t.length); for (let i = 0; i < a.length; i++) a[i] = t.charCodeAt(i); return a; };
const pic = b => new Blob([bytes(b)], { type: 'image/webp' });
lo[0] = pic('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');
const pause = ms => new Promise(r => setTimeout(r, ms));
async function get(u, kind) { for (let t = 0; t < 4; t++) { try { const r = await fetch(u); if (r.ok) return await r[kind](); } catch { } await pause(300 * (t + 1)); } }
async function sharpOne(i) { const b = await get(url(i), 'blob'); if (b) { hi[i] = b; gone[i] = false; wake(); } }
// v/ (n/ for phones) holds all 780 real frames as one compact full HD video, cut into closed groups of 12 frames (6 pictures and the 6 half-way ones).
// It is small enough to arrive ahead of the visitor, so nothing soft is ever shown. Browsers that cannot unpack it use the separate pictures instead.
const groups = Array(65), PER = small ? 5 : 2, VC = { codec: small ? 'avc1.64001f' : 'avc1.640028', codedWidth: small ? 1280 : 1920, codedHeight: small ? 720 : 1080, optimizeForLatency: true };
let film = false, dec = null, job = false, faults = 0;
async function load() {
  try { film = typeof VideoDecoder !== 'undefined' && (await VideoDecoder.isConfigSupported(VC)).supported === true; } catch { film = false; }
  if (!film) return pictures();
  wake(); flows();
  const left = new Set(Array(Math.ceil(65 / PER)).keys());
  await Promise.all([0, 1].map(async w => { while (w && !groups[0]) await pause(20); while (left.size && film) { // what lies ahead of the visitor first
    const c = Math.floor(cur / 6 / PER), far = a => (a - c) * way >= 0 ? Math.abs(a - c) : Math.abs(a - c) * 3 + 2, n = [...left].sort((a, b) => far(a) - far(b))[0]; left.delete(n);
    const list = await get((small ? 'n/' : 'v/') + n + '.json?v=7', 'json'); if (!list) { left.add(n); await pause(1000); continue; }
    for (const [f, b] of list) (groups[f / 12 | 0] ||= []).push([f, bytes(b)]);
    for (const [f] of list) hi[f >> 1] = true; wake();
  } }));
}
// How many pictures in a row have arrived between the visitor's place and where they are heading (Infinity: all of them).
function arrived() { const c = way > 0 ? Math.floor(cur) : Math.ceil(cur), e = Math.round(goal); for (let k = 0; ; k++) { const i = c + k * way; if ((e - i) * way < 0) return Infinity; if (!hi[i]) return k; } }
let pace = 30;
function take(f, wait) {
  const i = f.timestamp >> 1, map = f.timestamp & 1 ? midB : sharp; if (map.has(i) && map.get(i).full) return f.close();
  wait.push(createImageBitmap(f).then(b => { b.full = true; map.get(i)?.close(); map.set(i, b); wake(); }).catch(() => { }).finally(() => f.close()));
}
// Unpacks one group at a time. The half-way frames are only needed for slow movement; nothing depends on them, so they can be left out.
async function unpack(g, halves) {
  job = true; const wait = [];
  try {
    if (!dec || dec.state === 'closed') { dec = new VideoDecoder({ output: f => dec.out(f), error: () => { } }); dec.configure(VC); }
    dec.out = f => take(f, wait);
    for (const [f, data] of groups[g]) if (halves || !(f & 1)) dec.decode(new EncodedVideoChunk({ type: f % 12 ? 'delta' : 'key', timestamp: f, data }));
    await dec.flush(); await Promise.all(wait); faults = 0;
  } catch { try { dec.close(); } catch { } dec = null; if (++faults > 3) { film = false; hi.fill(undefined); pictures(); } }
  job = false; wake();
}
function ahead() {
  if (!sharp.has(0) && cur < 3) decode(0); if (job) return;
  const c = way > 0 ? Math.floor(cur) : Math.ceil(cur), slow = Math.abs(vel) < 45, near = g => slow && Math.abs(g * 6 + 2.5 - c) < 9;
  for (let k = 0; k < 30; k++) { const i = k < 25 ? c + k * way : c - (k - 24) * way, g = i / 6 | 0; if (i >= 0 && i < N && groups[g] && !sharp.get(i)?.full) return unpack(g, near(g)); }
  if (slow) for (let k = -1; k < 5; k++) { const i = c + k * way, g = i / 6 | 0; if (i >= 0 && i < N && groups[g] && !midB.has(i)) return unpack(g, true); }
}
async function pictures() {
  const asked = new Set(); let k = 0, light = 3;
  const net = Promise.all([0, 1, 2].map(async w => {
    if (w) while (!lo[1] && !gone[1]) await pause(30); // the start of the story comes first
    while (k < 13) { const n = k++, list = await get('p/' + n + '.json?v=7', 'json'); for (let q = 0; q < 30; q++) if (list) lo[n * 30 + q] = pic(list[q]); else gone[n * 30 + q] = !hi[n * 30 + q]; wake(); }
    light--;
  }));
  flows();
  if (small) { // phones: 10 packs of 39 pictures in story order, each stretch turns sharp as it arrives; the stretch being looked at comes first
    const left = new Set([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]); if (net) await Promise.race([net, pause(2500)]);
    while (left.size) { const c = Math.min(9, Math.floor((cur + 8) / 39)), n = [...left].sort((a, b) => Math.abs(a - c - .1) - Math.abs(b - c - .1))[0]; left.delete(n); const list = await get('m/' + n + '.json?v=7', 'json'); if (list) { list.forEach((b, q) => { hi[n * 39 + q] = pic(b); }); wake(); } }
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
  const src = film ? lo[i] : hi[i] || lo[i]; if (!src) return;
  busy.add(i);
  try { const b = await createImageBitmap(src), old = sharp.get(i); b.full = src === hi[i] || i === 0; sharp.set(i, b); if (old) old.close(); } catch { if (src === hi[i]) hi[i] = null; else lo[i] = null; if (!hi[i] && !lo[i]) gone[i] = true; }
  busy.delete(i); wake();
}
// w/ holds, for every two neighbouring pictures, where each part of them is at the moment half way (measured on the real frame in between).
// With it the graphics chip draws any moment in between, so slow scrolling and the end of a scroll glide instead of stepping.
const flow = Array(N), FW = 72, FH = 41;
async function flows() {
  if (typeof DecompressionStream === 'undefined') return;
  const left = new Set(Array(33).keys());
  await Promise.all([0, 1].map(async () => { while (left.size) { // a stretch gets its motion as soon as its pictures are in, nearest first
    const c = (cur + 4 * way) / 12 - .5, all = hi.every(Boolean), n = [...left].sort((a, b) => Math.abs(a - c) - Math.abs(b - c)).find(n => { if (all) return true; for (let q = n * 12; q < Math.min(N, n * 12 + (film ? 12 : 13)); q++) if (!hi[q]) return false; return true; });
    if (n === undefined || (film && arrived() < Infinity)) { await pause(80); continue; } left.delete(n);
    const t = await get('w/' + n + '.json?v=7', 'json'); if (!t) continue;
    try {
      const z = new Int8Array(await new Response(new Blob([bytes(t)]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer()), P = FW * FH;
      for (let q = 0; q * P * 4 < z.length; q++) {
        const o = new Float32Array(P * 4); // stored as differences between neighbours, square-rooted; turned into parts of the picture's size
        for (let c = 0; c < 4; c++) for (let y = 0, k = 0; y < FH; y++) for (let x = 0, v = 0; x < FW; x++, k++) { v = (v + z[(q * 4 + c) * P + k]) << 24 >> 24; o[k * 4 + c] = v * Math.abs(v) / 25 / (c & 1 ? 540 : 960); }
        flow[n * 12 + q] = o;
      }
    } catch { } wake();
  } }));
}
const midB = new Map(); // the real frames half way between every two pictures, from v/ or n/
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
  if (a && b && t && !flow[i]) { const m = midB.get(i); a = !m ? t < .5 ? a : b : t < .25 ? a : t < .75 ? m : b; t = 0; } // no motion yet: the nearest real frame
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
  e.style.setProperty('--n', n); let v = 0; // the paragraph's words start after the title's last one
  for (const p of $$('p', e)) if (p.matches('.acts')) for (const x of p.children) x.style.setProperty('--i', v += 3);
    else p.replaceChildren(...p.textContent.trim().split(/\s+/).flatMap(x => { const o = el('span', 'v', x); o.style.setProperty('--i', v++); return [o, ' ']; }));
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
    e.classList.toggle('on', on); if (!on && (f > b || f < a) && !e.classList.contains('read')) { seen.add(e); e.classList.add('read'); }
  }
  $('#skipstory').classList.toggle('off', f > 676);
  const [x, y, w, h] = place(f), o = ramp(f, 330, 424, 12);
  for (const [e, P, l] of [[$('#pinA'), PA, .15], [$('#pinB'), PB, .095]]) { e.style.setProperty('--l', l * h + 'px'); e.style.opacity = o; const X = x + at(P, f, 1) * w, k = Math.max(0, (e.hw || (e.hw = e.offsetWidth / 2)) + 12 - X); e.style.setProperty('--k', k + 'px'); e.style.transform = `translate(${X + k}px,${y + at(P, f, 2) * h}px) translate(-50%,-100%)`; }
}
// While the visitor scrolls by finger, wheel or trackpad, the page waits for the film: it never runs more than LEAD pictures ahead, so no text is skipped
// and the film stops soon after the fingers do. Nothing jumps, because the stage stands still on the screen all the while. Keys, links and the scrollbar stay free.
let hand = -1e9; const LEAD = 40;
addEventListener('wheel', () => { hand = performance.now() + 400; }, { passive: true }); for (const k of ['touchstart', 'touchmove', 'touchend']) addEventListener(k, () => { hand = performance.now() + 2500; }, { passive: true });
function wait(span) {
  if (calm || performance.now() > hand || !W || scrollY > span + H * .5 && cur >= N - 2) return;
  const y = scrollY, one = span * .95 / (N - 1), low = (cur - LEAD) * one, high = cur + LEAD >= N - 1 ? 1e9 : (cur + LEAD) * one;
  if (y > high + 1 && ready(Math.min(N - 1, Math.floor(cur) + 3))) scrollTo({ top: high, behavior: 'instant' }); else if (y < low - 1 && y < span) scrollTo({ top: low, behavior: 'instant' });
}
const READ = 1.95, seen = new Set(); let lim = 55; // seconds a text stays at least, the first time it is shown
function tick(t) {
  raf = 0; top_.classList.toggle('solid', view !== 'home' ? scrollY > 8 : scrollY > story.offsetHeight - innerHeight + 30);
  if (view !== 'home' || !W) return;
  const span = story.offsetHeight - innerHeight; wait(span); goal = Math.max(0, Math.min(1, scrollY / span / .95)) * (N - 1); // the last part of the scroll is left for the last text
  if (goal !== seenGoal) { seenGoal = goal; moved = t; }
  // A jump straight past the end (End key, scrollbar): go to the last scene, so its text is always there.
  if (scrollY >= span && N - 1 - cur > LEAD + 5) { cur = N - 24; vel = 0; }
  if (scrollY <= 0 && cur > LEAD + 5) { cur = 20; vel = 0; } // and the same for a jump to the top
  const dt = (last ? Math.max(1, Math.min(50, t - last)) : 16) / 1000; last = t;
  // When the visitor stops scrolling, come to rest exactly on a whole, untouched HD picture.
  const aim = t - moved > 90 ? Math.round(goal) : goal; if (aim !== cur) way = aim > cur ? 1 : -1;
  if (calm) { cur = Math.round(goal); vel = 0; } else {
    // How far ahead is prepared: the glide slows down gently when little is ready, and never jumps or halts.
    const base = way > 0 ? Math.floor(cur) : Math.ceil(cur); let any = 0, full = 0, k = 1;
    for (; k < 25; k++) { const j = base + k * way; if (j < 0 || j >= N) { any = full = 99; break; } if (!sharp.has(j) && !gone[j]) break; any = k; if (full === k - 1 && (ready(j) && sharp.get(j)?.full)) full = k; }
    const part = Math.abs(cur - base), most = Math.max(8, Math.min(110, Math.max((full - part) * 9, Math.min(30, (any - part) * 9))));
    // While the download is still behind the visitor, the glide goes only as fast as pictures arrive: it slows and catches up, and never stops and jumps.
    const got = film ? arrived() - part : Infinity, want = got === Infinity ? 110 : Math.max(.5, got); pace += (want - pace) * (want < pace ? 1 - Math.exp(-dt / .12) : 1 - Math.exp(-dt / .5));
    // However hard the visitor scrolls, each text stays long enough to be read. Once the story itself has left the screen, there is nothing to wait for.
    const f = cur * 2 + 1, here = beats.find(([, a, b]) => f >= a - 6 && f <= b), calmly = scrollY > span + H * .5 ? 110 : here ? Math.max(18, Math.min(55, (Math.min(780, here[2]) - Math.max(1, here[1])) / 2 / (seen.has(here[0]) ? 1.3 : READ))) : 55;
    lim += (calmly - lim) * (1 - Math.exp(-dt / .12));
    const top = Math.min(most, film ? pace : most, lim);
    // A damped spring: speed always changes smoothly, at the start, on the way and at the end.
    const T = .13, w = 2 / T, x = w * dt, e = 1 / (1 + x + .48 * x * x + .235 * x * x * x), d = Math.max(-top * T, Math.min(top * T, cur - aim)), to = cur - d, m = (vel + w * d) * dt;
    vel = (vel - w * m) * e; let next = to + (d + m) * e;
    if ((aim - cur) * (next - aim) > 0) { next = aim; vel = 0; }
    if (any < 99) { const end = base + any * way; if ((next - end) * way > 0) { next = end; vel *= .5; } }
    // Until the motion between two pictures is there, land briskly on real frames rather than creep from one to the next.
    if (film && !flow[Math.min(N - 2, Math.floor(cur))] && arrived() === Infinity && Math.abs(next - cur) < 22 * dt) next = Math.abs(aim - cur) < 22 * dt ? aim : cur + Math.sign(aim - cur) * 22 * dt;
    if (Math.abs(aim - next) < .003 && Math.abs(vel) < .2) { next = aim; vel = 0; }
    cur = Math.max(0, Math.min(N - 1, next));
  }
  const i = Math.round(cur);
  if (scrollY < story.offsetHeight) {
    for (const k of sharp.keys()) { const d = (k - i) * way; if (d > (film ? 32 : 27) || d < (film ? -13 : -8)) { sharp.get(k).close(); sharp.delete(k); } }
    if (film) ahead(); else for (let k = 0; k < 24; k++) { if (hi[i + k * way] || k < 12) decode(i + k * way); if (k < 6) decode(i - k * way); }
    for (const k of midB.keys()) { const d = (k - i) * way; if (d > 14 || d < -8) { midB.get(k).close(); midB.delete(k); } }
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
