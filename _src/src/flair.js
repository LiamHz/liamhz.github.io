/* ---------- wall graphics: glyph patches across the seams, open cells. Everything is drawn from the wall's own data. ---------- */
const { flair, setFlair } = (() => {
const LIME = '#c6ff1a', BLK = '#0b0c08', ORG = '#f5310b';
const hash = (x, y, s = 0) => { let h = Math.imul(x * 73856093 ^ y * 19349663 ^ s * 83492791, 2654435761); h ^= h >>> 15; return (h >>> 0) / 4294967296; };
const box = (c, x, y, w, h) => c.fillRect(x, y, w, h);
// One glyph per cell, drawn on a unit square. `f` is the ink, `g` the ground showing through its holes.
const GL = {
  dot: (c, s) => { c.beginPath(); c.arc(.5 * s, .5 * s, .13 * s, 0, 7); c.fill(); },
  bead: (c, s) => { c.beginPath(); c.arc(.5 * s, .5 * s, .3 * s, 0, 7); c.fill(); },
  plus: (c, s) => { box(c, .1 * s, .46 * s, .8 * s, .08 * s); box(c, .46 * s, .1 * s, .08 * s, .8 * s); },
  star: (c, s) => { c.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + Math.PI / 4, r = (i % 2 ? .1 : .6) * s; c.lineTo(.5 * s + r * Math.cos(a), .5 * s + r * Math.sin(a)); } c.fill(); },
  ring: (c, s) => { c.beginPath(); c.arc(.5 * s, .5 * s, .42 * s, 0, 7); c.arc(.5 * s, .5 * s, .24 * s, 7, 0, true); c.fill('evenodd'); },
  eye: (c, s, g) => { box(c, .04 * s, .04 * s, .92 * s, .92 * s); c.fillStyle = g; c.beginPath(); c.arc(.5 * s, .5 * s, .33 * s, 0, 7); c.fill(); c.restore(); c.save(); c.beginPath(); c.arc(.5 * s, .5 * s, .14 * s, 0, 7); c.fill(); },
  nest: (c, s, g) => { box(c, .04 * s, .04 * s, .92 * s, .92 * s); c.fillStyle = g; box(c, .16 * s, .16 * s, .68 * s, .68 * s); c.restore(); c.save(); box(c, .32 * s, .32 * s, .36 * s, .36 * s); },
  hole: (c, s, g) => { box(c, 0, 0, s, s); c.fillStyle = g; c.beginPath(); c.arc(.5 * s, .5 * s, .2 * s, 0, 7); c.fill(); },
  cross: (c, s, g) => { box(c, 0, 0, s, s); c.fillStyle = g; GL.star(c, s); },
  check: (c, s) => { for (let j = 0; j < 4; j++) for (let i = j % 2; i < 4; i += 2) box(c, i * s / 4, j * s / 4, s / 4, s / 4); },
  hatch: (c, s) => { c.beginPath(); c.rect(0, 0, s, s); c.clip(); c.lineWidth = .09 * s; c.beginPath(); for (let i = -3; i < 5; i++) { c.moveTo(i * s / 4, s); c.lineTo(i * s / 4 + s, 0); } c.stroke(); },
  chev: (c, s) => { for (const k of [0, .42]) { c.beginPath(); [[.08, 0], [.32, 0], [.58, .5], [.32, 1], [.08, 1], [.34, .5]].forEach(([x, y]) => c.lineTo((x + k) * s, y * s)); c.fill(); } },
  arch: (c, s) => { box(c, 0, .5 * s, .3 * s, .5 * s); box(c, .7 * s, .5 * s, .3 * s, .5 * s); box(c, .2 * s, .2 * s, .6 * s, .3 * s); },
  knot: (c, s) => { box(c, 0, 0, .3 * s, .4 * s); box(c, .7 * s, 0, .3 * s, .4 * s); box(c, .2 * s, .35 * s, .6 * s, .3 * s); box(c, 0, .6 * s, .3 * s, .4 * s); box(c, .7 * s, .6 * s, .3 * s, .4 * s); },
  aster: (c, s) => { c.lineWidth = .08 * s; for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + Math.PI / 6, x = (.5 + .38 * Math.cos(a)) * s, y = (.5 + .38 * Math.sin(a)) * s; c.beginPath(); c.moveTo(.5 * s, .5 * s); c.lineTo(x, y); c.stroke(); c.beginPath(); c.arc(x, y, .1 * s, 0, 7); c.fill(); } },
  up: (c, s) => { box(c, .44 * s, .1 * s, .12 * s, .9 * s); c.lineWidth = .12 * s; c.beginPath(); c.moveTo(.12 * s, .46 * s); c.lineTo(.5 * s, .1 * s); c.lineTo(.88 * s, .46 * s); c.stroke(); },
  half: (c, s) => { c.beginPath(); c.arc(.5 * s, .5 * s, .44 * s, Math.PI / 2, Math.PI * 1.5); c.fill(); c.lineWidth = .06 * s; c.beginPath(); c.arc(.5 * s, .5 * s, .42 * s, 0, 7); c.stroke(); },
  full: (c, s) => box(c, -.3, -.3, s + .6, s + .6),
};
const glyphAt = (c, k, x, y, s, ink, ground = '#fff') => { c.save(); c.translate(x, y); c.fillStyle = c.strokeStyle = ink; c.save(); GL[k](c, s, ground); c.restore(); c.restore(); };
// Tone to glyph, light to heavy. Neighbouring blocks pick different families so the field reads as woven.
const TONE = [['dot', 'dot', 'dot'], ['plus', 'dot', 'dot'], ['star', 'bead', 'hatch'], ['ring', 'check', 'star'], ['eye', 'nest', 'check'], ['hole', 'cross', 'hole'], ['full', 'full', 'full']];
const mono = (c, t, x, y, ink, px = 11, al = 'left') => { c.fillStyle = ink; c.font = `400 ${px}px Martian, monospace`; try { c.fontStretch = 'semi-condensed'; } catch {} c.textAlign = al; c.textBaseline = 'alphabetic'; c.fillText(t.toUpperCase(), x, y); return c.measureText(t.toUpperCase()).width; };
const pad = (n, k = 4) => String(Math.round(n)).padStart(k, '0');
// Code 39 bars.
const C39 = Object.fromEntries('0000110100 1100100001 2001100001 3101100000 4000110001 5100110000 6001110000 7000100101 8100100100 9001100100 A100001001 B001001001 C101001000 D000011001 E100011000 F001011000 G000001101 H100001100 I001001100 J000011100 K100000011 L001000011 M101000010 N000010011 O100010010 P001010010 Q000000111 R100000110 S001000110 T000010110 U110000001 V011000001 W111000000 X010010001 Y110010000 Z011010000 -010000101 .110000100 *010010100'.split(' ').map(s => [s[0], s.slice(1)]));
const bars = (c, t, x, y, w, h, ink) => { const seq = [...`*${t}*`].flatMap(ch => [...C39[ch] + '0'].map(b => b === '1' ? 2.6 : 1)), u = w / seq.reduce((a, b) => a + b, 0); c.fillStyle = ink; seq.forEach((b, i) => { if (i % 10 % 2 === 0) box(c, x, y, b * u, h); x += b * u; }); };
// Numerals with cut corners, on a 4 by 6 field.
const NUM = { 0: [[1, 0, 3, 0, 4, 1, 4, 5, 3, 6, 1, 6, 0, 5, 0, 1, 1, 0, 2, 0]], 1: [[.6, 1.2, 2, 0, 2, 6], [.4, 6, 3.6, 6]], 2: [[0, 1.5, 0, 1, 1, 0, 3, 0, 4, 1, 4, 2.3, 0, 5.2, 0, 6, 4.4, 6]], 3: [[0, 1.3, 0, 1, 1, 0, 3, 0, 4, 1, 4, 2.2, 3.2, 3, 1.3, 3], [3.2, 3, 4, 3.8, 4, 5, 3, 6, 1, 6, 0, 5, 0, 4.7]], 4: [[3.1, 6.4, 3.1, 0, 2.6, 0, 0, 3.6, 0, 4.4, 4.4, 4.4]], 5: [[4.2, 0, 0, 0, 0, 2.6, 3, 2.6, 4, 3.6, 4, 5, 3, 6, 0, 6]], 6: [[3.7, 0, 1, 0, 0, 1, 0, 5, 1, 6, 3, 6, 4, 5, 4, 3.6, 3, 2.7, 0, 2.7]], 7: [[-.4, 0, 4, 0, 4, 1.2, 1.4, 6.4]], 8: [[1, 0, 3, 0, 4, 1, 4, 2.1, 3.1, 3, 4, 3.9, 4, 5, 3, 6, 1, 6, 0, 5, 0, 3.9, .9, 3, 0, 2.1, 0, 1, 1, 0, 2, 0], [.9, 3, 3.1, 3]], 9: [[.3, 6, 3, 6, 4, 5, 4, 1, 3, 0, 1, 0, 0, 1, 0, 2.4, 1, 3.3, 4, 3.3]] };
const digits = (c, t, x, y, h, ink) => { const u = h / 7; c.save(); c.strokeStyle = ink; c.lineWidth = u; c.lineJoin = 'bevel'; c.lineCap = 'butt'; for (const d of t) { for (const p of NUM[d]) { c.beginPath(); for (let i = 0; i < p.length; i += 2) c.lineTo(x + (p[i] + .5) * u, y + (p[i + 1] + .5) * u); c.stroke(); } x += 5.7 * u; } c.restore(); return x; };

// A picture's pixels at 3px steps, cropped the way the tile crops it.
const shots = {};
const shot = src => shots[src] ||= new Promise(ok => { const im = new Image(); im.onload = () => ok(im); im.src = asset(src); });
const sampler = (im, w, h, z = 1, px = .5, py = .5) => {
  const n = Math.ceil(w / 3), m = Math.ceil(h / 3), o = document.createElement('canvas'); o.width = n; o.height = m; const x = o.getContext('2d', { willReadFrequently: true });
  const k = Math.max(n / im.naturalWidth, m / im.naturalHeight) * z, iw = im.naturalWidth * k, ih = im.naturalHeight * k; x.drawImage(im, (n - iw) * px, (m - ih) * py, iw, ih);
  const d = x.getImageData(0, 0, n, m).data;
  return (X, Y, s) => { let r = 0, g = 0, b = 0, q = 0; const st = Math.max(1, s / 9 | 0); for (let j = Y / 3 | 0; j < (Y + s) / 3 && j < m; j += st) for (let i = X / 3 | 0; i < (X + s) / 3 && i < n; i += st) { const p = (Math.max(0, j) * n + Math.max(0, i)) * 4; r += d[p]; g += d[p + 1]; b += d[p + 2]; q++; } q ||= 1; return [r / q, g / q, b / q, (r * .3 + g * .59 + b * .11) / q / 255]; };
};
// Split a cell where the picture has detail, keep it whole where it is flat.
function mosaic(c, S, x, y, s, o) {
  const t = S(x, y, s), h = s / 2;
  if (s > o.min) { const q = [S(x, y, h)[3], S(x + h, y, h)[3], S(x, y + h, h)[3], S(x + h, y + h, h)[3]]; if (Math.max(...q) - Math.min(...q) > o.split) { for (const [i, j] of [[0, 0], [1, 0], [0, 1], [1, 1]]) mosaic(c, S, x + i * h, y + j * h, h, o); return; } }
  let v = o.dark ? t[3] : 1 - t[3]; v = Math.max(0, Math.min(1, (v - o.lo) / (o.hi - o.lo))) + (o.lift ? o.lift(x + h, y + h) : 0); if (v < .05) return;
  const L = Math.min(o.top ?? 6, Math.floor(v * 6.99)), fam = hash(x / o.fam | 0, y / o.fam | 0, 3) * 3 | 0;
  glyphAt(c, TONE[Math.max(0, L)][s <= 7 ? 0 : fam], x, y, s, o.ink ? o.ink(t, v) : LIME, o.ground);
}
const deep = ([r, g, b, l]) => { const k = l > .62 ? .62 / l : 1; return `rgb(${r * k | 0},${g * k | 0},${b * k | 0})`; };

/* Glyph patches. Each one starts where pictures meet and spreads across the seam, so two or three of them share it.
   Placed from the packed layout, so it holds at any width. KEEP is what a patch may not cover, as fractions of the picture. */
const KEEP = { mielgo: [[.27, 0, .77, 1]], onemore: [[.12, 0, .33, .7], [.38, 0, .72, .85], [.75, .05, .97, .75]], 'l-rat': [[.12, .1, .88, .9]], 'sv-3': [[.29, 0, .71, 1]], 'ls-1': [[.24, 0, .72, 1]], rise: [[.12, 0, .95, .86]], 'l-dialogue': [[.08, .1, .76, .95]], 'l-runner': [[.1, .02, .8, .97]], 'ls-2': [[.28, 0, .76, 1]], 'ego-3': [[.15, 0, .76, .92]], 'sv-1': [[.3, 0, .72, 1]], 'sv-2': [[.15, .2, .52, 1]], 'x-earth': [[.2, .04, .8, 1]], 'rise-2': [[.34, 0, .68, .95]], 'j-milk': [[.03, .55, .45, 1], [.33, 0, .7, 1]], 'l-vi': [[.38, .28, .76, .76]], 'pyp-2': [[.22, 0, .74, .95]], 'l-forest': [[.24, .26, .66, .97]], 'ego-1': [[.2, 0, .88, 1]], 'x-sphere': [[.1, 0, .9, 1]], 'rise-3': [[.13, 0, .86, 1]], 'l-faker': [[.08, .04, .92, .96]], 'ls-3': [[.24, 0, .76, 1]], 'x-garbage': [[.04, 0, .96, 1]] };
const STAIR = [[17, 13, 9, 5, 2], [11, 8, 5, 2], [7, 4, 2]];
// Small enough to read as a weave, light to heavy.
const WEAVE = [['dot', 'dot', 'dot'], ['plus', 'dot', 'plus'], ['star', 'plus', 'dot'], ['bead', 'star', 'ring'], ['ring', 'bead', 'star'], ['hole', 'ring', 'bead'], ['cross', 'hole', 'check']];
const plan = wall => {
  const U = narrow.matches ? 7 : 9, px = v => parseFloat(v) || 0, H = px(wall.style.height), T = $$('.tile', wall).filter(t => !t.hidden).map(t => { const s = t.style, w = WALL[+t.dataset.i], x = px(s.left), y = px(s.top); return { t, x, y, r: x + px(s.width), b: y + px(s.height) - (t.classList.contains('m') && wall.classList.contains('labels') ? 26 : 0), w: t.classList.contains('m') ? w : null, id: w && (w.img || w.vid) }; });
  for (const q of T) if (q.w) { const W = q.r - q.x, h = q.b - q.y, R = q.w.r[0] / q.w.r[1], k = Math.max(W, h * R), g = k / R; q.keep = (KEEP[q.id] || []).map(([a, b, c, d]) => [q.x + a * k - (k - W) / 2, q.y + b * g - (g - h) / 2, q.x + c * k - (k - W) / 2, q.y + d * g - (g - h) / 2]); }
  // Every corner of every picture, moved to the middle of the gap beside it.
  const seen = new Set(), P = []; for (const q of T) if (q.w) for (const x of [q.x - 2.5, q.r + 2.5]) for (const y of [q.y - 2.5, q.b + 2.5]) { const k = Math.round(x) + ',' + Math.round(y); if (!seen.has(k)) { seen.add(k); P.push([x, y]); } }
  const make = ([x, y], one) => {
    const sd = Math.round(x + y * 3), lean = hash(sd, 1) < .5, quads = [];
    for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      const q = T.find(q => q.w && x + sx * 12 > q.x && x + sx * 12 < q.r && y + sy * 12 > q.y && y + sy * 12 < q.b); if (!q) continue;
      const wide = sx < 0 ? x - q.x : q.r - x, tall = sy < 0 ? y - q.y : q.b - y, big = (sx === sy) === lean ? 0 : 1 + (hash(sd, sx + 2, sy + 2) * 2 | 0), rows = STAIR[narrow.matches ? Math.max(1, big) : big].flatMap((n, k) => [n * 2, Math.max(1, n * 2 - 1 - (hash(k, sd, sx + 5) * 3 | 0))]).slice(0, Math.max(2, Math.floor(tall * .42 / U)));
      let last = 1e9; const got = rows.map((n, j) => { let m = Math.min(n, last, Math.floor(wide * .62 / U)); const y0 = sy < 0 ? y - (j + 1) * U : y + j * U; for (const [a, b, c, d] of q.keep) if (y0 + U > b && y0 < d) { const near = sx < 0 ? x - c : a - x; m = Math.min(m, near < 0 && (sx < 0 ? x > a : x < c) ? 0 : near < 0 ? m : Math.floor(near / U)); } last = Math.max(0, m); return last; }); for (let j = got.length - 2; j >= 0; j--) got[j] = Math.min(got[j], got[j + 1] * 2 + 7);
      quads.push({ q, sx, sy, got, n: got.reduce((a, b) => a + b, 0) });
    }
    const use = one ? quads.sort((a, b) => b.n - a.n).slice(0, 1) : quads, full = new Map(); for (const u of use) full.set(u.q, (full.get(u.q) || 0) + u.n);
    const solid = [...full.values()].filter(n => n >= 26).length; return { x, y, use, U, sd, tiles: [...full.keys()], solid, n: [...full.values()].reduce((a, b) => a + b, 0) };
  };
  const all = P.map(p => make(p)).filter(p => p.solid >= 2).map(p => ({ ...p, score: Math.min(p.n, 330) * (p.solid > 2 ? 1.5 : 1) })).sort((a, b) => b.score - a.score), out = [], W = Math.max(...T.map(t => t.r)), far = (p, d) => out.every(o => Math.hypot((o.x - p.x) * .5, o.y - p.y) > d && !o.tiles.some(t => p.tiles.includes(t)));
  for (const p of all) if (out.length < Math.max(2, Math.round(H * W / 9.5e5)) && far(p, 430)) out.push(p);
  // Now and then, just a corner, well away from the rest.
  let lone = 0; for (const p of P.map(p => make(p, 1)).filter(p => p.n > 70 && p.y > 60).sort((a, b) => b.n - a.n)) if (lone < (H > 2600 ? 2 : 1) && far(p, 420)) { out.push(p); lone++; }
  return out;
};
async function weave(wall, look) {
  const run = wall._wv = {}, loud = look === 'c', dark = look !== 'a', ground = dark ? BLK : '#fff', ink = loud ? LIME : dark ? '#fff' : '#0c0c0c', made = [];
  for (const p of plan(wall)) {
    const { U, x, y, use, sd } = p, C = new Map(), key = (i, j) => i + ',' + j;
    for (const u of use) u.got.forEach((n, j) => { for (let i = 0; i < n; i++) C.set(key(u.sx < 0 ? -i - 1 : i, u.sy < 0 ? -j - 1 : j), u); });
    if (!C.size) continue; const K = [...C.keys()].map(k => k.split(',').map(Number)), x0 = Math.min(...K.map(k => k[0])), x1 = Math.max(...K.map(k => k[0])) + 1, y0 = Math.min(...K.map(k => k[1])), y1 = Math.max(...K.map(k => k[1])) + 1;
    const S = new Map(); for (const u of use) if (!S.has(u.q)) S.set(u.q, u.q.w.flip ? () => [0, 0, 0, .85] : sampler(await shot(u.q.w.img ? `media/wall/${u.q.id}.webp` : `media/wall/${u.q.id}.jpg`), u.q.r - u.q.x, u.q.b - u.q.y));
    if (wall._wv !== run || !wall.isConnected) return;
    const cv = document.createElement('canvas'), d = Math.min(2, devicePixelRatio || 1); cv.className = 'nx wv'; cv.setAttribute('aria-hidden', 'true'); cv.dataset.over = p.tiles.map(t => t.id).join(' '); cv.style.cssText = `left:${x + x0 * U}px;top:${y + y0 * U}px;width:${(x1 - x0) * U}px;height:${(y1 - y0) * U}px`; cv.width = (x1 - x0) * U * d; cv.height = (y1 - y0) * U * d;
    const c = cv.getContext('2d'); c.scale(d, d); c.translate(-x0 * U, -y0 * U); c.fillStyle = ground; for (const [i, j] of K) box(c, i * U - .3, j * U - .3, U + .6, U + .6);
    // The coordinates sit once, in the widest row by the seam.
    const top = use.slice().sort((a, b) => b.got[1] - a.got[1])[0], lab = `X${pad(Math.max(0, x))} Y${pad(Math.max(0, y))}`, lw = Math.ceil((lab.length * 7.4 + 10) / U), text = !narrow.matches && top.got[1] > lw + 3, inLab = (i, j) => text && (top.sy < 0 ? j < 0 && j >= -2 : j >= 0 && j < 2) && (top.sx < 0 ? i < 0 && i >= -lw : i >= 0 && i < lw);
    const picture = (i, j) => !C.has(key(i, j)) && T_in(use, x + (i + .5) * U, y + (j + .5) * U);
    for (const [i, j] of K) {
      if (inLab(i, j)) continue;
      // Heaviest against the picture, thinning towards the seam, and heavier where the picture is dark.
      let e = 6; for (let r = 1; r < 6 && e === 6; r++) if (picture(i + r, j) || picture(i - r, j) || picture(i, j + r) || picture(i, j - r)) e = r;
      const u = C.get(key(i, j)), l = S.get(u.q)(x + i * U - u.q.x, y + j * U - u.q.y, U)[3], v = .1 + .42 * (1 - (e - 1) / 5) + .5 * (dark ? l : 1 - l) + (hash(i, j, sd) - .5) * .2; if (v < .16) continue;
      glyphAt(c, WEAVE[Math.min(6, v * 6.2 | 0)][hash(i >> 2, j >> 1, sd) * 3 | 0], i * U, j * U, U, ink, ground);
    }
    if (text) mono(c, lab, top.sx < 0 ? -5 : 5, top.sy < 0 ? -5 : 13, ink, 11, top.sx < 0 ? 'right' : 'left');
    made.push(cv);
  }
  $$('.wv', wall).forEach(e => e.remove()); wall.append(...made);
}
const T_in = (use, x, y) => use.some(({ q }) => x > q.x && x < q.r && y > q.y && y < q.b);
// A picture printed as an ordered dither in one ink, with a spine.
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
async function dither(t, w) {
  let cv = $('.nx', t); if (!cv) { cv = document.createElement('canvas'); cv.className = 'nx'; t.append(cv); }
  const im = await shot(w.img ? `media/wall/${w.img}.webp` : `media/wall/${w.vid}.jpg`); if (!cv.isConnected) return; const [c, W, H] = fit(cv); if (!W) return; const S = sampler(im, W, H), s = 3, spine = 18;
  c.fillStyle = BLK; box(c, 0, 0, W, H); c.fillStyle = LIME;
  for (let j = 0; j * s < H; j++) for (let i = 0; i * s < W; i++) { const l = S(i * s, j * s, 1)[3]; if (l * 1.05 > (BAYER[(j % 4) * 4 + i % 4] + .5) / 16) box(c, i * s, j * s, s - .6, s - .6); }
  for (let j = 0; j < 4; j++) for (let i = 0; i < 8; i++) if (hash(i, j, 5) < 1 - (i + j) / 10) { c.fillStyle = BLK; box(c, i * 14, j * 14, 14, 14); glyphAt(c, ['eye', 'star', 'nest', 'bead'][hash(i >> 1, j, 8) * 4 | 0], i * 14, j * 14, 14, LIME, BLK); }
  c.fillStyle = LIME; box(c, W - spine, 0, spine, H); c.save(); c.translate(W - 5, H - 8); c.rotate(-Math.PI / 2); mono(c, `${w.title}`, 0, 0, BLK, 11); c.restore(); glyphAt(c, 'half', W - spine + 3, 5, 12, BLK, LIME);
}

/* Open cells in the grid. `at` is the piece they sit in front of. */
const CELLS = {
  b: [{ at: 1, k: 'count', r: [5, 3] }, { at: 4, k: 'index', r: [2, 1] }, { at: 8, k: 'field', src: 'l-runner', r: [5, 4], z: 1.1 }, { at: 12, k: 'tape', r: [14, 1], span: 2 }, { at: 15, k: 'open', r: [5, 3] }, { at: 20, k: 'field', src: 'x-earth', r: [3, 2], z: 1, py: .5 }, { at: 24, k: 'index', r: [5, 2] }, { at: 28, k: 'open', r: [2, 1] }],
  c: [{ at: 1, k: 'count', r: [5, 3] }, { at: 3, k: 'tape', r: [14, 1], span: 2 }, { at: 5, k: 'field', src: 'x-earth', r: [3, 2], z: 1, py: .5 }, { at: 9, k: 'index', r: [2, 1] }, { at: 13, k: 'field', src: 'l-runner', r: [1, 1], z: 1.1 }, { at: 17, k: 'open', r: [5, 2] }, { at: 22, k: 'tape', r: [14, 1], span: 2 }, { at: 25, k: 'field', src: 'sv-3', r: [4, 3], z: 1.25, py: .4 }, { at: 29, k: 'count', r: [5, 3] }],
};
const DITHER = ['rise-2', 'ego-3'];
const cell = {
  // How many pieces are up, in cut numerals over a woven ground.
  count(c, w, h, t, o) {
    const U = w / 20, n = String(WALL.filter(q => q.img || q.vid).length); c.fillStyle = LIME; box(c, 0, 0, w, h);
    for (let j = 0; j < h / U; j++) for (let i = 11; i < 20; i++) { const v = (i - 9) / 11 * .8 + Math.sin(i * .7 + j * .55) * .22, q = hash(i, j, 2); if (q < v) glyphAt(c, TONE[1 + Math.floor(q / v * 4)][hash(i / 3 | 0, j / 3 | 0, 7) * 3 | 0], i * U, j * U, U, BLK, LIME); }
    const H = h * .5, y = h * .2; digits(c, n, U, y, H, BLK); mono(c, w < 260 ? 'Pieces' : 'Pieces on the wall', U, y - 9, BLK); bars(c, 'LIAMHZ.COM', U, h - U * 2.1, w * .46, U * 1.2, BLK); glyphAt(c, 'star', w * .46 + U * 1.7, h - U * 2.1, U * 1.2, BLK, LIME);
  },
  // Contents, as a specimen of the glyph set with the real tallies.
  index(c, w, h, t, o) {
    const mine = WALL.filter(q => q.mine).length, posts = $$('.rail [data-lead]').length, rows = [['nest', 'Mine', mine], ['eye', 'Studies', WALL.filter(q => (q.img || q.vid) && !q.mine).length], ['knot', 'Posts', posts], ['aster', 'Songs', SONGS.length]], s = Math.min(30, h / 6.2), ink = '#0c0c0c';
    c.fillStyle = '#fff'; box(c, 0, 0, w, h); const lh = (h - 12) / 4; rows.forEach(([g, n, v], i) => { const y = 6 + i * lh + (lh - s) / 2; c.fillStyle = ink; if (i) box(c, 0, 6 + i * lh, w, 1); glyphAt(c, g, 0, y, s, i ? ink : ORG); mono(c, n, s + 14, y + s / 2 + 4, ink); if (w > 260) for (let k = 0; k < v; k++) glyphAt(c, 'full', w * .42 + k * 9, y + s * .2, 5, i ? ink : ORG); mono(c, pad(v, 3), w - 2, y + s / 2 + 4, ink, 11, 'right'); });
  },
  // Nothing much, on purpose: registration marks, where you are, one glyph.
  open(c, w, h, t, o) {
    const ink = '#0c0c0c', n = Math.max(4, Math.round(w / 56)), s = w / n, m = Math.floor(h / s); c.fillStyle = '#fff'; box(c, 0, 0, w, h);
    for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) glyphAt(c, hash(i, j, 4) < .16 ? 'dot' : 'plus', i * s + s / 2 - 5, j * s + s / 2 - 5, 10, '#9a9a9a');
    const g = Math.min(58, h * .34), gx = (n >> 1) * s + s / 2 - g / 2, gy = (m >> 1) * s + s / 2 - g / 2; c.fillStyle = '#fff'; box(c, gx - 6, gy - 6, g + 12, g + 12); glyphAt(c, ['aster', 'eye', 'arch'][hash(t.offsetTop | 0, t.offsetLeft | 0) * 3 | 0], gx, gy, g, ORG);
    const row = (T, x, y, al) => { c.font = '400 11px Martian'; const W = c.measureText(T).width + 8; c.fillStyle = '#fff'; box(c, al === 'right' ? x - W : x, y - 12, W, 16); mono(c, T, x, y, ink, 11, al); };
    row(`X${pad(t.offsetLeft)}`, 0, 12); row(`Y${pad(t.offsetTop)}`, w, 12, 'right'); row(`${pad(w)}:${pad(h)}`, 0, h - 3);
  },
  // A picture from the wall, woven.
  async field(c, w, h, t, o) {
    const im = await shot(`media/wall/${o.src}.${o.src[0] === 'x' ? 'jpg' : 'webp'}`), U = w / 14, S = t._S = sampler(im, w, h, o.z, .5, o.py ?? .5), P = t._p; c.fillStyle = BLK; box(c, 0, 0, w, h);
    for (let j = 0; j < h / U; j++) for (let i = 0; i < 14; i++) mosaic(c, S, i * U, j * U, U, { min: U / 4, split: .11, lo: .1, hi: .9, fam: U * 2, ground: BLK, dark: true, lift: P && ((x, y) => Math.hypot(x - P[0], y - P[1]) < 58 ? .3 : 0) });
  },
  // A ticker of what is on the site.
  tape(c, w, h, t, o) {
    const items = [...$$('[data-lead] .t').map(e => e.textContent), ...SONGS.map(s => `${s.title} ${s.bpm ? Math.round(s.bpm) + ' BPM' : ''}`)], G = ['knot', 'nest', 'arch', 'half', 'aster', 'eye', 'star', 'chev']; c.fillStyle = BLK; box(c, 0, 0, w, h);
    const s = h * .5, y = (h - s) / 2; let x = -(o.x || 0), first = x;
    for (let r = 0; r < 4 && x < w; r++) { items.forEach((it, i) => { const W = (o.w ||= {})[it] ||= (c.font = '400 14px Martian, monospace', c.measureText(it.toUpperCase()).width + s + 14 + 34); if (x + W > 0 && x < w) { glyphAt(c, G[i % 8], x, y, s, LIME, BLK); const wd = mono(c, it, x + s + 14, h / 2 + 5, LIME, 14); } x += W; }); if (!r) o.len = x - first; }
  },
};
async function flair(wall) {
  const look = wall.dataset.flair || '';
  if (wall.classList.contains('moving')) { clearTimeout(wall._after); wall._after = setTimeout(() => flair(wall), 620); }   // sizes are only true once tiles land
  for (const t of $$('.tile', wall)) {
    if (t._o) { const cv = $('canvas', t), [c, w, h] = fit(cv); if (w && h) await cell[t._o.k](c, w, h, t, t._o); continue; }
    const w = WALL[+t.dataset.i]; if (!w || !t.classList.contains('m')) continue; w.i = +t.dataset.i;
    if (look === 'c' && DITHER.includes(w.img)) dither(t, w); else $('.nx', t)?.remove();
  }
  if ('adc'.includes(look || '-')) weave(wall, look); else { wall._wv = null; $$('.wv', wall).forEach(e => e.remove()); }
}
function setFlair(wall, look) {
  $$('.fx', wall).forEach(t => t.remove()); $$('.nx', wall).forEach(t => t.remove()); clearInterval(wall._tick); wall.dataset.flair = look;
  for (const o of CELLS[look] || []) {
    const t = document.createElement('div'); t.className = 'tile fx'; Object.assign(t.dataset, { r: o.r[0] / o.r[1], span: o.span || 1, mine: 1, h: 2, kind: o.k }); t.setAttribute('aria-hidden', 'true'); t.innerHTML = '<canvas></canvas>'; t._o = { ...o };
    $(`.tile[data-i="${o.at}"]`, wall)?.before(t);
    const draw = () => { const [c, w, h] = fit($('canvas', t)); if (w && h) cell[o.k](c, w, h, t, t._o); };
    if (o.k === 'field') { t.onpointermove = e => { const b = t.getBoundingClientRect(), n = [e.clientX - b.left, e.clientY - b.top]; if (t._p && Math.hypot(n[0] - t._p[0], n[1] - t._p[1]) < 12) return; t._p = n; draw(); }; t.onpointerleave = () => { t._p = null; draw(); }; }
  }
  // The ticker steps on twos, like the animatics.
  if (!still) wall._tick = setInterval(() => { if (!wall.isConnected) return clearInterval(wall._tick); for (const t of $$('.fx[data-kind=tape]', wall)) { const b = t.getBoundingClientRect(); if (b.bottom < 0 || b.top > innerHeight) continue; const o = t._o; o.x = ((o.x || 0) + 4) % (o.len || 1e9); const [c, w, h] = fit($('canvas', t)); if (w) cell.tape(c, w, h, t, o); } }, 83);
  pack(wall);
}
return { flair, setFlair };
})();
