/* ---------- the deck: one player for the whole site, four stems in step ---------- */
const STEMS = ['vocals', 'drums', 'bass', 'other'];
const Deck = new class extends EventTarget {
  paused = true; at = 0; bufs = new Map(); mute = {}; solo = null; vis = { vocals: 1, drums: 1, bass: 1, other: 1 }; touched = false; ghost = 0;
  on(s) { return this.solo ? this.solo === s : !this.mute[s]; }
  get dur() { return SONGS[song].dur; }
  get currentTime() { return this.paused ? this.at : Math.min(this.dur, Math.max(0, this.ctx.currentTime - this.t0)); }
  set currentTime(v) { this.touched = true; this.at = Math.max(0, Math.min(this.dur - .05, v)); if (!this.paused) this.start(); this.emit('seeked'); }
  // Before anyone presses play, drawings show a moment from inside the song instead of a blank start.
  // A hovered song that makes no sound yet runs on the wall clock instead (ghost).
  get shown() { return this.ghost ? this.ghosted : this.touched ? this.currentTime : SONGS[song].cue; }
  get ghosted() { return (performance.now() - this.ghost) / 1e3 % this.dur; }
  get idle() { return this.paused || !!this.ghost; }
  emit(e) { this.dispatchEvent(new Event(e)); }
  wake() {
    if (this.ctx) return this.ctx.resume();
    const c = this.ctx = new (window.AudioContext || webkitAudioContext)(), out = this.out = c.createGain(), sp = c.createChannelSplitter(2); this.g = {};
    for (const s of STEMS) { this.g[s] = c.createGain(); this.g[s].connect(out); }
    out.connect(c.destination); out.connect(sp); this.an = [0, 1].map(i => { const a = c.createAnalyser(); a.fftSize = 2048; a.smoothingTimeConstant = .7; a.minDecibels = -78; a.maxDecibels = -14; sp.connect(a, i); return a; });
    this.levels(); return c.resume();
  }
  levels() { if (this.g) for (const s of STEMS) this.g[s].gain.setTargetAtTime(this.on(s) ? 1 : 0, this.ctx.currentTime, .015); this.emit('levels'); }
  whole() { this.solo = null; this.mute = {}; this.levels(); }
  load(k) {
    if (!this.bufs.has(k)) this.bufs.set(k, Promise.all(STEMS.map(async s => {
      const u = asset(`media/music/${SONGS[k].k}-${s}.m4a`); let b;
      if (u.startsWith('data:')) { const r = atob(u.slice(u.indexOf(',') + 1)); b = new Uint8Array(r.length); for (let i = 0; i < r.length; i++) b[i] = r.charCodeAt(i); b = b.buffer; } else b = await (await fetch(u)).arrayBuffer();
      return this.ctx.decodeAudioData(b);
    })).catch(e => { this.bufs.delete(k); throw e; }));
    return this.bufs.get(k);
  }
  halt() { this.src?.forEach(s => { s.onended = null; try { s.stop(); } catch { } }); this.src = null; }
  start() {
    this.halt(); const c = this.ctx, when = c.currentTime + .03; this.t0 = when - this.at;
    this.src = this.now.map((b, i) => { const s = c.createBufferSource(); s.buffer = b; s.connect(this.g[STEMS[i]]); s.start(when, this.at); return s; });
    this.src[0].onended = () => { this.pause(); this.at = 0; this.emit('ended'); };
  }
  async play() {
    const id = this.id = {}, k = song; this.touched = true; this.emit('busy');
    try { await this.wake(); const b = await this.load(k); if (this.id !== id) return; this.now = b; if (this.ghost) { this.at = this.ghosted; this.ghost = 0; } this.paused = false; this.start(); this.emit('play'); } catch (e) { console.warn('audio', e); this.emit('pause'); }
  }
  pause() { this.id = null; if (!this.paused) { this.at = this.currentTime; this.paused = true; this.halt(); } this.emit('pause'); }
  // How loud a stem is at a moment, following the mute buttons so the picture always matches the sound.
  env(s, t) { const e = SONGS[song].env[s], i = t * 50, a = i | 0; if (t < 0 || a >= e.length) return 0; const p = parseInt(e[a], 36), q = parseInt(e[Math.min(e.length - 1, a + 1)], 36); return (p + (q - p) * (i - a)) / 35 * this.vis[s]; }
};

/* ---------- instruments: each one reads the same song its own way ---------- */
const MONO = (s = 11, w = 400) => `${w} ${s}px Martian, monospace`, HAIR = '#dcdcdc', DIM = '#707070';
const hash = n => { n = Math.imul(n ^ (n >>> 15), 2246822519); n = Math.imul(n ^ (n >>> 13), 3266489917); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
const barLen = S => 240 / S.bpm, barOf = (S, t) => Math.floor((t - S.bar0) / barLen(S)), firstBar = S => barOf(S, .05);
const chordAt = (S, t) => S.chords.find(c => t >= c[0] && t < c[1]) || S.chords.at(-1);
const mix = (h, k) => { const n = parseInt(h.slice(1), 16), f = v => Math.round(255 + (v - 255) * k); return `rgb(${f(n >> 16)},${f(n >> 8 & 255)},${f(n & 255)})`; };

// A whole song in one drawing, painted once and kept until the song, the size or the mix changes.
const kept = new WeakMap();
function reel1(c, w, h, S, mix, paint) {
  let o = kept.get(c); if (!o) kept.set(c, o = { cv: document.createElement('canvas') }); const d = Math.min(2, devicePixelRatio || 1, 12000 / w), id = [S.k, w, h, d, mix].join();
  if (o.id !== id) { o.id = id; o.cv.width = Math.max(1, w * d); o.cv.height = Math.max(1, h * d); const g = o.cv.getContext('2d'); g.scale(d, d); paint(g); } return o.cv;
}
const FAINT = .28;
// At rest there is no sound to read, so the small scope and vector draw the notes of the moment instead: their pitches, as loud as their part is there.
const hum = (S, t, ch) => { const d = new Float32Array(1024); for (const s of ['vocals', 'bass', 'other']) { const v = Deck.env(s, t) * .5; if (v < .01) continue; const L = S.notes[s].filter(n => n[0] <= t && n[0] + n[1] > t - .4).slice(-3); L.forEach((n, k) => { const f = 440 * 2 ** ((n[2] - 69) / 12) * Math.PI * 2 / 44100; for (let i = 0; i < 1024; i++) d[i] += v / L.length * (Math.sin(f * i + ch * (.5 + k * .9)) + .3 * Math.sin(f * 2 * i + ch)); }); } return d; };
const gear = {
  pic: (c, w, h, S, t) => picture(c, w, h, S, t),
  // Four stems, each drawn in its own hand, moving past a fixed line on the same clock as the notes below. Colour is loudness.
  // Solid once heard, faint before. The clip is joined end to end, so the strip is full from the first second.
  stems(c, w, h, S, t) {
    const gut = w < 300 ? 0 : 38, full = w + gut, pps = full / (barLen(S) * 4), now = full * .3 - gut, W = S.dur * pps;
    const im = reel1(c, W, h, S, STEMS.map(s => Deck.vis[s].toFixed(2)).join(), g => {
      const lh = h / 4, heat = v => v > .62 ? S.a : v > .34 ? S.b : v > .1 ? INK : '#9b9b9b', top = (s, x, d) => { let m = 0; for (let q = 0; q < 4; q++) m = Math.max(m, Deck.env(s, (x + d * q / 4) / pps)); return m; };
      STEMS.forEach((s, l) => {
        const m = lh * (l + .5);
        if (s === 'vocals') for (let p = 0; p < 4; p++) { let y0 = m; for (let x = 0; x <= W; x += 1.5) { const v = top(s, x, 1.5), y = m + v * lh * .46 * Math.sin(x * .2 + p * .5) * (1 - p * .2); if (x) { g.globalAlpha = 1 - p * .22; g.strokeStyle = heat(v); g.lineWidth = p ? .7 : 1.2; g.beginPath(); g.moveTo(x - 1.5, y0); g.lineTo(x, y); g.stroke(); } y0 = y; } }
        else if (s === 'drums') for (let x = 0; x < W; x += 3) { const v = top(s, x, 3), H = Math.max(1, v * lh * .88); g.fillStyle = heat(v); g.fillRect(x, m - H / 2, 1.5, H); }
        else if (s === 'bass') for (let x = 0; x < W; x += 1.5) { const v = top(s, x, 1.5), H = Math.max(1, v * lh * .6); g.fillStyle = heat(v); g.fillRect(x, m - H / 2, 1.7, H); }
        else for (let x = 0; x < W; x += 4) { const v = top(s, x, 4), n = Math.round(v * lh * .44 / 3.5); g.fillStyle = heat(v); for (let q = -n; q <= n; q++) g.fillRect(x, m + q * 3.5 - .9, 1.8, 1.8); }
        g.globalAlpha = 1;
      });
    });
    const at = (a, z) => { c.save(); c.beginPath(); c.rect(a, 0, z - a, h); c.clip(); for (let x = now - t * pps - W; x < z; x += W) if (x + W > a) c.drawImage(im, x, 0, W, h); c.restore(); };
    c.globalAlpha = FAINT; at(now, w); c.globalAlpha = 1; at(0, now);
    const f = c.createLinearGradient(0, 0, now * .7, 0); f.addColorStop(0, '#fff'); f.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = f; c.fillRect(0, 0, now * .7, h); c.fillStyle = INK; c.fillRect(now | 0, 0, 1.5, h);
  },
  // Notes: four bars wide, voice, bass and everything else, with the chord on top and the drums underneath.
  roll(c, w, h, S, t) {
    const bl = barLen(S), span = bl * 4, x0 = w * .3, X = q => x0 + (q - t) / span * w, th = 1, sm = w < 300, dh = sm ? 17 : 30, all = [...S.notes.vocals, ...S.notes.bass, ...S.notes.other].map(n => n[2]), lo = Math.min(...all) - 1, hi = Math.max(...all) + 1, rh = (h - th - dh) / (hi - lo + 1), Y = m => th + (hi - m) * rh, a = t - x0 / w * span, z = a + span;
    c.fillStyle = '#f3f3f3'; for (let m = lo; m <= hi; m++) if ([1, 3, 6, 8, 10].includes(m % 12)) c.fillRect(0, Y(m), w, rh);
    c.font = MONO(); c.textBaseline = 'middle';
    for (let b = barOf(S, a); b <= barOf(S, z); b++) for (let q = 0; q < 4; q++) { const x = X(S.bar0 + (b + q / 4) * bl) | 0; c.fillStyle = q ? '#ececec' : '#bdbdbd'; c.fillRect(x, q ? th : 0, 1, h);  }
for (const [p, q] of S.chords) { if (q < a || p > z) continue; const x = X(p); c.fillStyle = '#e2e2e2'; c.fillRect(x | 0, 0, 1, th); }
    for (const [s, col, H] of [['other', S.b, .8], ['bass', INK, 1.3], ['vocals', S.a, 1.3]]) for (const [p, d, m] of S.notes[s]) {
      if (p + d < a || p > z) continue; const live = t >= p && t < p + d, x = X(p), hh = Math.max(2.5, rh * H) ; c.globalAlpha = (live ? 1 : p > t ? .42 : .62) * (.12 + .88 * Deck.vis[s]); c.fillStyle = col; c.fillRect(x, Y(m) + (rh - hh) / 2, Math.max(2, d / span * w - 1), hh);
    }
    c.globalAlpha = 1; for (const [p, band, v] of S.hits) { if (p < a || p > z) continue; const live = t >= p && t < p + .1, s = sm ? 2 : 3; c.globalAlpha = .15 + .85 * Deck.vis.drums; c.fillStyle = p < t ? INK : '#b4b4b4'; c.fillRect(X(p) - s / 2, h - (sm ? 3 : 5) - band * (sm ? 5 : 8) - s / 2, s, s); }
    c.globalAlpha = 1; c.fillStyle = '#bdbdbd'; c.fillRect(0, h - dh + 1, w, 1); c.fillStyle = INK; c.fillRect(x0 | 0, 0, 1.5, h);
  },
  // Every sixteenth of the song against twelve bands, left ear above and right ear below: the whole song, with a line travelling through it.
  dots(c, w, h, S, t) {
    const st = barLen(S) / 16, k = (Deck.vis.vocals + Deck.vis.drums + Deck.vis.bass + Deck.vis.other) / 4, N = Math.min(Math.ceil(S.dur / st), Math.floor(w / Math.max(3.1, h / 25 * .95))), sx = w / N, s = h / 25;
    const im = reel1(c, w, h, S, k.toFixed(2), g => {
      for (let i = 0; i < N; i++) { const a = Math.floor((i / N * S.dur - S.bar0) / st), z = Math.max(a + 1, Math.floor(((i + 1) / N * S.dur - S.bar0) / st)); for (let ch = 0; ch < 2; ch++) for (let b = 0; b < 12; b++) { const G = S.dots[ch][b]; let v = 0; for (let q = Math.max(0, a); q < z && q < G.length; q++) v = Math.max(v, parseInt(G[q], 36) / 35); g.fillStyle = v < .06 ? '#c4c4c4' : b < 4 ? INK : b < 8 ? S.a : S.b; g.beginPath(); g.arc((i + .5) * sx, h / 2 + (ch ? 1 : -1) * (b + .75) * s, Math.max(.45, v * Math.min(sx, s * 1.15) * .5 * k), 0, 7); g.fill(); } }
    });
    const x = Math.max(0, Math.min(w, t / S.dur * w)); c.globalAlpha = FAINT; c.drawImage(im, 0, 0, w, h); c.globalAlpha = 1;
    if (x > .5) { const q = im.width / w; c.clearRect(0, 0, x, h); c.drawImage(im, 0, 0, x * q, im.height, 0, 0, x, h); } c.fillStyle = INK; c.fillRect(Math.min(w - 1.5, x), 0, 1.5, h);
  },
  scope(c, w, h, S, t) {
    c.strokeStyle = '#ececec'; c.lineWidth = 1; for (let i = 1; i < 4; i++) { c.beginPath(); c.moveTo(w * i / 4 | 0, 0); c.lineTo(w * i / 4 | 0, h); c.moveTo(0, h * i / 4 | 0); c.lineTo(w, h * i / 4 | 0); c.stroke(); }
    [['#a8a8a8', 1], [S.a, 0]].forEach(([col, k]) => { const a = Deck.an?.[k], d = new Float32Array(1024); if (a && !Deck.idle) a.getFloatTimeDomainData(d); else if (w < 300) d.set(hum(S, t, k)); let o = 0; while (o < 400 && !(d[o] <= 0 && d[o + 1] > 0)) o++; c.strokeStyle = col; c.lineWidth = k ? 1 : 1.6; c.beginPath(); for (let i = 0; i < 560; i += 2) c[i ? 'lineTo' : 'moveTo'](i / 560 * w, h / 2 - d[(o + i) % 1024] * h * .46); c.stroke(); });
  },
  spectrum(c, w, h, S, t) {
    const sm = w < 100, n = w < 40 ? 7 : sm ? 12 : 32, d = new Uint8Array(1024), a = Deck.an?.[0]; if (a && !Deck.idle) a.getByteFrequencyData(d); let bi = 0, bv = 0; const v = Array.from({ length: n }, (_, i) => { const p = 2 * Math.pow(340, i / n) | 0, q = Math.max(p + 1, 2 * Math.pow(340, (i + 1) / n) | 0); let m = 0; for (let j = p; j < q; j++) m = Math.max(m, d[j]); m = Math.pow(m / 255, 1.8); if (sm && Deck.idle) { const G = S.dots[0][i]; m = parseInt(G[Math.max(0, Math.min(G.length - 1, (t - S.bar0) / barLen(S) * 16 | 0))], 36) / 35 * (i < 4 ? Deck.vis.bass : i < 8 ? Deck.vis.vocals : Deck.vis.drums); } if (m > bv) { bv = m; bi = i; } return m; });
    if (Deck.pk?.length !== n) Deck.pk = Array(n).fill(0); const pk = Deck.pk; v.forEach((m, i) => { pk[i] = Math.max(m, pk[i] - .012); const s = w / n; c.fillStyle = i === bi && bv ? S.a : INK; c.fillRect(i * s, h - 1 - m * (h - 6), s - 1.5, m * (h - 6) + 1); c.fillStyle = S.a; c.fillRect(i * s, h - 4 - pk[i] * (h - 6), s - 1.5, 1.5); });
  },
  vector(c, w, h, S, t) {
    const r = Math.min(w, h) / 2 - 2, x = w / 2, y = h / 2; c.strokeStyle = HAIR; c.lineWidth = 1; for (const k of [1, .5]) { c.beginPath(); c.arc(x, y, r * k, 0, 7); c.stroke(); } c.beginPath(); c.moveTo(x - r * .7, y - r * .7); c.lineTo(x + r * .7, y + r * .7); c.moveTo(x + r * .7, y - r * .7); c.lineTo(x - r * .7, y + r * .7); c.stroke();
    const rest = !Deck.an || Deck.idle; if (rest && w >= 100) return; const [l, q] = rest ? [hum(S, t, 0), hum(S, t, 1)] : Deck.an.map(a => { const d = new Float32Array(1024); a.getFloatTimeDomainData(d); return d; }); c.strokeStyle = S.a; c.lineWidth = .8; c.beginPath(); for (let i = 0; i < 1024; i += 2) { const z = w < 100 && !rest ? .62 : 1, a = (l[i] - q[i]) * r * 1.1 * z, b = (l[i] + q[i]) * r * .62 * z; c[i ? 'lineTo' : 'moveTo'](x + a, y - b); } c.stroke();
  },
};

/* ---------- the picture: a collage that keeps building for about ten seconds, then hands over to the next one ----------
   A scene opens as a smear of its own first shot, comes into focus in pieces, and from then on every drum hit cuts, pastes, eats or drags
   something. Nothing is wiped until the next scene, so the panel is always the sum of what the song has done to it. */
const kits = {}; const kit = S => { let k = kits[S.k]; if (!k) { k = kits[S.k] = { im: new Image(), fg: new Image(), sort: {}, fig: {} }; for (const [p, u] of [['im', ''], ['fg', '-fig']]) { k[p].onload = () => dispatchEvent(new Event('song')); k[p].src = asset(`media/music/${S.k}${u}.webp`); } } return k.im.naturalWidth && k.fg.naturalWidth ? k : null; };
const leaf = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, w | 0); c.height = Math.max(1, h | 0); return c; };
const sceneBars = S => Math.max(4, Math.round(10 / barLen(S)));
// The cues: every drum hit, plus eighth notes wherever the drums leave a hole, so quiet passages keep moving too.
const cues = (S, drums) => (S.cues ||= {})[drums] ||= (() => {
  const L = drums ? S.hits.map(([t, b, v]) => [t, b, v]) : [], st = barLen(S) / 8;
  for (let t = S.bar0; t < S.dur; t += st) if (t >= 0 && !L.some(q => Math.abs(q[0] - t) < st * .6)) L.push([t, Math.round((t - S.bar0) / st) % 4 ? 2 : 1, .5]);
  L.sort((a, b) => a[0] - b[0]); return L.filter((q, i) => !i || q[0] - L[i - 1][0] > .055 || q[1] < 2);
})();
// One shot with every row of pixels sorted dark to light, in runs.
function smear(K, s) {
  if (K.sort[s]) return K.sort[s]; const n = 150, m = 170, o = leaf(n, m), x = o.getContext('2d', { willReadFrequently: true }), fw = K.im.naturalWidth / 3, fh = K.im.naturalHeight / 2;
  x.drawImage(K.im, s % 3 * fw, (s / 3 | 0) * fh, fw, fh, 0, 0, n, m); const D = x.getImageData(0, 0, n, m), d = D.data;
  for (let j = 0; j < m; j++) for (let i = 0; i < n;) { const run = Math.min(n - i, 40 + hash((j >> 2) * 31 + i * 7 + s) * 130 | 0), px = []; for (let q = 0; q < run; q++) { const p = (j * n + i + q) * 4; px.push([d[p], d[p + 1], d[p + 2]]); } px.sort((a, b) => a[0] * .3 + a[1] * .6 + a[2] * .1 - b[0] * .3 - b[1] * .6 - b[2] * .1); px.forEach((c, q) => { const p = (j * n + i + q) * 4; d[p] = c[0]; d[p + 1] = c[1]; d[p + 2] = c[2]; }); i += run; }
  x.putImageData(D, 0, 0); return K.sort[s] = o;
}
// A figure three ways: as shot with a thin outline, greyed flat, and as a solid shape.
function figure(K, S, i) {
  if (K.fig[i]) return K.fig[i]; const n = K.fg.naturalHeight, src = leaf(n, n), x = src.getContext('2d'); x.drawImage(K.fg, i * n, 0, n, n, 0, 0, n, n);
  const flat = (col, a = 1) => { const o = leaf(n, n), c = o.getContext('2d'); c.drawImage(src, 0, 0); c.globalCompositeOperation = 'source-atop'; c.globalAlpha = a; c.fillStyle = col; c.fillRect(0, 0, n, n); return o; };
  const w = flat('#fff'), out = img => { const o = leaf(n, n), c = o.getContext('2d'); for (let q = 0; q < 8; q++) c.drawImage(w, Math.cos(q * .785) * 2.5, Math.sin(q * .785) * 2.5); c.drawImage(img, 0, 0); return o; };
  const d = x.getImageData(0, 0, n, n).data; let top = n; for (let p = 3; p < d.length; p += 4) if (d[p] > 90) { top = (p >> 2) / n | 0; break; }
  return K.fig[i] = { n, top: top / n, looks: [out(src), out(flat('#8b93a6', .62)), out(flat(S.b, .8)), out(flat('#f4f6fa', .72))] };
}
const plates = new WeakMap();
function plate(key, S, K, t, ow, oh, drums) {
  let P = plates.get(key); if (!P) plates.set(key, P = {});
  const len = sceneBars(S) * barLen(S), n = Math.floor((t - S.bar0) / len), id = [S.k, n, ow, oh, drums].join(), t0 = S.bar0 + n * len, Q = cues(S, drums), order = [0, 2, 4, 1, 5, 3], N = ((n % 6) + 6) % 6, base = order[N], next = order[(N + 1) % 6];
  if (P.id !== id || t < P.t - .001) { P.id = id; P.o ||= leaf(1, 1); P.o.width = ow; P.o.height = oh; P.i = Q.findIndex(q => q[0] >= t0); if (P.i < 0) P.i = Q.length; P.chain = null; P.fresh = true; }
  P.t = t; const c = P.o.getContext('2d'), fw = K.im.naturalWidth / 3, fh = K.im.naturalHeight / 2, gx = ow / 12, gy = oh / 15, cell = Math.max(4, Math.round(ow / 56));
  const shot = (s, x, y, w, h, z = 1, ox = .5, oy = .5) => { const k = Math.max(w / fw, h / fh) * z, sw = w / k, sh = h / k; c.drawImage(K.im, s % 3 * fw + (fw - sw) * ox, (s / 3 | 0) * fh + (fh - sh) * oy, sw, sh, x, y, w, h); };
  const real = (x, y, w, h) => { c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); shot(base, 0, 0, ow, oh); c.restore(); };
  const smooth = (s, y = 0, h = oh) => { const o = smear(K, s); c.drawImage(o, 0, y / oh * o.height, o.width, h / oh * o.height, 0, y, ow, h); };
  if (P.fresh) { P.fresh = false; smooth(base); }
  const drag = (y, h, d) => { c.drawImage(P.o, 0, y, ow, h, d, y, ow, h); if (d > 0) c.drawImage(P.o, d, y, 2, h, 0, y, d, h); else c.drawImage(P.o, ow + d - 2, y, 2, h, ow + d, y, -d, h); };
  const pull = (x, y, w, h) => c.drawImage(P.o, x, y, 2, h, x, y, w, h);   // one column stretched into streaks
  const INKS = [S.a, S.b, '#e9eef4', S.a, INK];
  const eat = (x, y, w, h, col, th, up) => { const nx = Math.ceil(w / cell), ny = Math.ceil(h / cell), o = P.s ||= leaf(1, 1); o.width = nx; o.height = ny; const q = o.getContext('2d', { willReadFrequently: true }); q.drawImage(P.o, x, y, nx * cell, ny * cell, 0, 0, nx, ny); const d = q.getImageData(0, 0, nx, ny).data; c.fillStyle = col; for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const p = (j * nx + i) * 4, l = (d[p] * .3 + d[p + 1] * .6 + d[p + 2] * .1) / 255; if (up ? l > th : l < th) c.fillRect(x + i * cell, y + j * cell, cell + .5, cell + .5); } };
  const sheet = (x, y, w, h, r) => { const f = Math.max(5, ow / 88); c.fillStyle = r(20) < .6 ? '#e6edf2' : S.b; c.fillRect(x, y, w, h); c.fillStyle = r(20) < .6 ? '#20242c' : '#fff'; c.font = `400 ${f}px Martian, monospace`; c.textBaseline = 'top'; c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); const L = S.notes.other, k0 = r(21) * L.length | 0; for (let i = 0; (i + 1.2) * f * 1.5 < h; i++) { const e = L[(k0 + i) % L.length]; c.fillText(`${e[0].toFixed(2).padStart(5, '0')} ${chordAt(S, e[0])[3].padEnd(7)} ${e[2]} ${'.'.repeat(1 + e[1] * 12 | 0)}`, x + f, y + f * (.7 + i * 1.5)); } c.restore(); };
  const frame = (x, y, w, h, r) => { c.strokeStyle = r(24) < .7 ? '#fff' : INK; c.lineWidth = Math.max(1, ow / 480); c.strokeRect(x + .5, y + .5, w, h); const f = Math.max(5, ow / 72), T = `${(r(25) * 999 | 0)}.${(r(26) * 99 | 0)}`; c.font = `400 ${f}px Martian, monospace`; c.textBaseline = 'top'; c.fillStyle = INK; c.fillRect(x, y - f * 1.5, f * T.length * .72 + f, f * 1.5); c.fillStyle = '#fff'; c.fillText(T, x + f * .4, y - f * 1.3); };
  const mini = (s, x, y, w, h, r) => { shot(s, x, y, w, h, 1 + r(9) * .7, r(10), r(11)); };
  for (; P.i < Q.length && Q[P.i][0] <= t; P.i++) {
    const [q, b, v] = Q[P.i], sd = Math.round(q * 1000), r = j => hash(sd + j * 7919), p = (q - t0) / len; if (p >= 1) break;
    const X = (r(1) * 11 | 0) * gx, Y = (r(2) * 14 | 0) * gy, other = [0, 1, 2, 3, 4, 5].filter(s => s !== base), s = other[r(3) * 5 | 0];
    if (p < .2) {                                                                   // coming into focus
      if (b === 0) real(0, Y, ow, (2 + (r(4) * 4 | 0)) * gy); else if (b === 1) { real(X - gx * 2, Y - gy, (5 + r(4) * 6) * gx, (3 + (r(5) * 5 | 0)) * gy); if (r(6) < .5) mini(s, X, Y, gx * 3, gy * 3, r); } else real(X, Y, (2 + (r(4) * 6 | 0)) * gx, (1 + (r(5) * 2 | 0)) * gy);
      if (r(7) < .35) drag((r(8) * 15 | 0) * gy, gy * (.3 + r(9)), (r(10) - .5) * ow * .5); continue;
    }
    if (p > .8 && b < 2) { const z = .5 + .5 * Math.min(1, (p - .8) / .16), w = z * ow, h = z * oh; shot(next, (ow - w) * r(4), (oh - h) * r(5), w, h); if (r(6) < .4) pull(0, Y, ow, gy * 1.5); continue; }   // the next picture shoulders in
    if (P.chain && b < 2) { const k = P.chain; k.w *= 1.38; k.h *= 1.38; k.x += gx * .9 * k.d; k.y -= gy * .6; mini(k.s, k.x, k.y, k.w, k.h, k.r); if (++k.n > 2) P.chain = null; continue; }
    const u = r(4);
    if (b === 2) {                                                                  // hats: small, quick, thin
      if (u < .26) drag((r(5) * 45 | 0) * gy / 3, gy * (.25 + r(6) * .5), (r(7) - .5) * ow * .7); else if (u < .44) { c.fillStyle = INKS[r(5) * 5 | 0]; c.fillRect(X, Y, gx * (1 + r(6) * 7), gy * (.12 + r(7) * .3)); } else if (u < .6) frame(X, Y + gy, gx * (1.5 + r(5) * 4), gy * (1 + r(6) * 3), r); else if (u < .8) eat(X, Y, gx * (2 + (r(5) * 3 | 0)), gy * (1 + (r(6) * 3 | 0)), INKS[r(7) * 4 | 0], .35 + r(8) * .3, r(9) < .6); else mini(s, X, Y, gx * (1.5 + r(5) * 2), gy * (1 + r(6) * 2), r);
    } else if (u < .42) { const tall = r(5) < .55, w = gx * (tall ? 2.6 + r(6) * 2.6 : 4 + r(6) * 4), h = gy * (tall ? 4 + r(7) * 4 : 1.6 + r(7) * 2.4), x = Math.min(X, ow - w * .7); mini(s, x, Y - gy, w, h, r); if (r(8) < .55) P.chain = { s, x, y: Y - gy, w, h, r, n: 0, d: x > ow / 2 ? -1 : .4 }; }
    else if (u < .66) { const w = gx * (4 + (r(5) * 7 | 0)), h = gy * (3 + (r(6) * 5 | 0)); eat(Math.min(X, ow - w * .6), Y - gy, w, h, INKS[r(7) * 4 | 0], r(8) < .6 ? .5 + r(9) * .2 : .3, r(8) < .6); }
    else if (u < .78) sheet(Math.min(X, ow - gx * 4), Y, gx * (2.5 + r(5) * 2.5), gy * (2 + r(6) * 4), r);
    else if (u < .9) for (let i = 0; i < 4; i++) drag((r(30 + i) * 14 | 0) * gy, gy * (.3 + r(40 + i) * 1.4), (r(50 + i) - .5) * ow * .8);
    else { pull(X, Y, ow - X, gy * (1 + (r(5) * 4 | 0))); if (r(6) < .5) real(0, Y - gy * 3, ow, gy * 2); }
  }
  return { o: P.o, n, p: (t - t0) / len, t0, len };
}
function picture(c, w, h, S, t) {
  c.fillStyle = INK; c.fillRect(0, 0, w, h); const K = kit(S); if (!K) return;
  const d = Math.min(1.5, devicePixelRatio || 1), drums = Deck.vis.drums > .3, P = plate(c.canvas, S, K, t, Math.round(w * d), Math.round(h * d), drums), bt = barLen(S) / 4, k = Math.floor((t - S.bar0) / bt), kr = j => hash(k * 131 + j * 17 + S.k.length);
  c.drawImage(P.o, 0, 0, w, h);
  const last = b => { let q = null; for (const x of S.hits) { if (x[0] > t) break; if (x[1] === b) q = x; } return q; }, lo = drums && last(0), sn = drums && last(1), kick = lo ? Math.exp(-(t - lo[0]) * 14) : 0, snap = sn && t - sn[0] < .11;
  // The figure holds its place while everything behind it changes. It flips between flat and full with the beat.
  if (P.p > .13 && P.p < .87) {
    const F = figure(K, S, ((P.n % 2) + 2) % 2), side = hash(P.n * 77 + 5) < .5, wide = F.top > .45, z = wide ? w * .92 : Math.min(h * .66, w * .95), x = wide ? w * .04 : side ? -z * .08 : w - z * .92, y = wide ? h * .5 - z * .5 : h - z + 1, fl = j => hash((k >> 1) * 131 + j * 17 + S.k.length), look = F.looks[fl(1) < .55 ? 0 : 1 + (fl(2) * 3 | 0)], inn = Math.min(1, (P.p - .13) / .02), R = 26;
    for (let i = 0; i < R; i++) { if (hash(i + P.n * 41) > inn) continue; const off = snap && hash(i * 13 + k) < .3 ? (hash(i * 7 + k * 3) - .5) * w * .3 : 0; c.drawImage(look, 0, i * F.n / R, F.n, F.n / R, x + off + kick * 3, y + i * z / R, z, z / R + .6); }
  }
  // The voice types the title, then it tears.
  if (Deck.vis.vocals > .3) {
    let a = -1, z = -1; for (const [q, l] of S.notes.vocals) { if (q > t) break; if (q - z > .55) a = q; z = Math.max(z, q + l); }
    if (a >= 0 && t < Math.min(z + .5, a + 2.8)) {
      const L = S.word.split('|'), sd = Math.round(a * 100), u0 = hash(sd), y = h * (.2 + hash(sd + 1) * .42); let x = 0, f = w * .15, ch = (t - a) / .045 | 0; c.textBaseline = 'alphabetic'; const type = q => { c.font = `800 ${q}px Archivo`; c.letterSpacing = -q * .05 + 'px'; };
      type(f); f *= Math.min(1, w * .72 / Math.max(...L.map(l => c.measureText(l).width))); type(f); x = w * .05 + u0 * Math.max(0, w * .88 - f * .3 - Math.max(...L.map(l => c.measureText(l).width))); c.fillStyle = '#fff'; const torn = t - a > L.join('').length * .045 + .7;
      L.forEach((l, i) => { const s = l.slice(0, Math.max(0, ch)); ch -= l.length; if (!s) return; const bx = x + (i ? f * .22 : 0), by = y + i * f * .95; if (!torn) return c.fillText(s, bx, by); for (let j = 0; j < 7; j++) { c.save(); c.beginPath(); c.rect(0, by - f * .8 + j * f * .16, w, f * .165); c.clip(); c.fillText(s, bx + (hash(sd + j * 5 + i * 31 + (k >> 1) * 3) < .35 ? (hash(sd + j + k) - .5) * f * 1.6 : 0), by); c.restore(); } });
      c.letterSpacing = '0px';
    }
  }
  c.fillStyle = INK; c.fillRect(0, 5, w * .42, 3); c.fillRect(w * .45, 5, w * .05, 3); c.fillStyle = '#fff'; c.fillRect(0, 5, w * .42 * Math.max(0, Math.min(1, P.p)), 3);
}

/* ---------- chrome: the bass inflates it, the drums throw spikes, the voice turns it, and the chord is written in its shadow ---------- */
const steady = S => S.steady ||= S.chords.reduce((o, q) => { const p = o.at(-1); if (p && (q[1] - q[0] < .7 || q[3] === p[3])) p[1] = q[1]; else o.push([...q]); return o; }, []);
function orb(cv) {
  const g = cv.getContext('webgl', { alpha: false, antialias: false, preserveDrawingBuffer: true }); if (!g) return null;
  const V = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}', F = `precision highp float;uniform vec2 R;uniform sampler2D N;uniform float T,B,D,O,X,Y,W;uniform vec3 A,C;
mat3 ry(float a){float c=cos(a),s=sin(a);return mat3(c,0.,s,0.,1.,0.,-s,0.,c);}mat3 rx(float a){float c=cos(a),s=sin(a);return mat3(1.,0.,0.,0.,c,-s,0.,s,c);}
float sm(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float ball(vec3 p,float a,float b,float r){vec3 d=vec3(sin(a)*cos(b),sin(b),cos(a)*cos(b));return length(p-d*(.5+.12*B))-r;}
float spike(vec3 p,vec3 d,float L){float q=clamp(dot(p,d),0.,L);return length(p-d*q)-.21*pow(1.-q/L,1.25)-.004;}
float map(vec3 p){float d=length(p)-(.3+.16*B);
 d=sm(d,ball(p,T*.5,.5+.3*sin(T*.7),.2+.1*B),.22);d=sm(d,ball(p,T*.5+2.1,-.4,.24+.08*O),.22);d=sm(d,ball(p,T*.5+4.2,.2+.4*cos(T*.5),.19+.1*B),.22);d=sm(d,ball(p,T*-.3+1.,-1.1,.16+.1*O),.2);
 float L=.72+.62*D;d=sm(d,spike(p,normalize(vec3(1.,.5,.2)),L),.1);d=sm(d,spike(p,normalize(vec3(-.8,.7,.3)),L*.9),.1);d=sm(d,spike(p,normalize(vec3(.3,-1.,.4)),L),.1);d=sm(d,spike(p,normalize(vec3(-.9,-.5,-.4)),L),.1);d=sm(d,spike(p,normalize(vec3(.2,.9,-.8)),L*.95),.1);d=sm(d,spike(p,normalize(vec3(.7,-.4,-.9)),L*.9),.1);return d;}
vec3 env(vec3 d){float s=smoothstep(-.1,.12,sin(d.y*5.+d.x*2.2+1.));float k=smoothstep(.55,.95,d.y);vec3 c=mix(vec3(.03,.03,.05),vec3(.93),s*.75+k*.6);c=mix(c,C,smoothstep(.45,.9,-d.y)*.75);c=mix(c,A,smoothstep(.72,.98,d.x)*.85);return min(c,1.);}
float word(vec2 q){return q.x<0.||q.x>1.||q.y<0.||q.y>1.?0.:texture2D(N,q).r;}
void main(){vec2 u=(gl_FragCoord.xy*2.-R)/min(R.x,R.y);vec3 o=vec3(0.,0.,3.4),d=normalize(vec3(u-vec2(0.,.06),-3.05));mat3 m=ry(X)*rx(Y);o=m*o;d=m*d;float t=1.8,h;bool hit=false;
 if(length(u)<1.5)for(int i=0;i<56;i++){h=map(o+d*t);if(h<.003){hit=true;break;}t+=h*.85;if(t>5.4)break;}
 float sh=1.-.13*exp(-dot((u-vec2(.05,-.86))*vec2(1.9,13.),(u-vec2(.05,-.86))*vec2(1.9,13.)));vec3 c=vec3(sh);c=mix(c,vec3(.5),W*word((u-vec2(.05,-.862))/vec2(.42,.105)+.5));
 if(hit){vec3 p=o+d*t;vec2 e=vec2(.004,0.);vec3 n=normalize(vec3(map(p+e.xyy)-map(p-e.xyy),map(p+e.yxy)-map(p-e.yxy),map(p+e.yyx)-map(p-e.yyx)));vec3 r=reflect(d,n);r=r*m;float f=pow(1.-max(0.,-dot(d,n)),4.);c=mix(env(r),vec3(.97),f*.6);}
 gl_FragColor=vec4(c,1.);}`;
  const sh = (t, s) => { const o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); if (!g.getShaderParameter(o, g.COMPILE_STATUS)) console.warn(g.getShaderInfoLog(o)); return o; }, P = g.createProgram(); g.attachShader(P, sh(g.VERTEX_SHADER, V)); g.attachShader(P, sh(g.FRAGMENT_SHADER, F)); g.linkProgram(P); if (!g.getProgramParameter(P, g.LINK_STATUS)) return null; g.useProgram(P);
  g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.bindAttribLocation(P, 0, 'p'); g.vertexAttribPointer(g.getAttribLocation(P, 'p'), 2, g.FLOAT, false, 0, 0);
  const tx = document.createElement('canvas'); tx.width = 512; tx.height = 128; const tc = tx.getContext('2d', { willReadFrequently: true }); g.bindTexture(g.TEXTURE_2D, g.createTexture()); for (const [a, b] of [[g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR]]) g.texParameteri(g.TEXTURE_2D, a, b); g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, true); let was;
  const write = s => { if (s === was) return; was = s; tc.fillStyle = '#000'; tc.fillRect(0, 0, 512, 128); tc.fillStyle = '#fff'; tc.font = '400 92px Martian, monospace'; tc.textAlign = 'center'; tc.textBaseline = 'middle'; tc.fillText(s, 256, 68, 500); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, tx); };
  document.fonts.load('400 92px Martian').then(() => { was = 0; cv.redraw?.(); });
  // Each chord turns it a little, by how far the root moved round the circle of fifths.
  const lean = (S, t) => { let v = 0; const L = steady(S); for (const q of L) { if (q[0] > t) break; let f = ((q[2] - L[0][2]) * 7 % 12 + 12) % 12; if (f > 6) f -= 12; v += (f * .2 - v) * (1 - Math.exp(-(Math.min(t, q[1]) - q[0]) / .5)); } return v; };
  const U = n => g.getUniformLocation(P, n), rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255), aim = { x: .4, y: .15 }; let drag = null;
  cv.onpointerdown = e => { drag = [e.clientX, e.clientY, aim.x, aim.y]; cv.setPointerCapture(e.pointerId); }; cv.onpointermove = e => { const b = cv.getBoundingClientRect(); cv.classList.toggle('on', Math.hypot(e.clientX - b.left - b.width / 2, e.clientY - b.top - b.height * .47) < Math.min(b.width, b.height) * .36); if (drag) { aim.x = drag[2] - (e.clientX - drag[0]) * .012; aim.y = Math.max(-1.2, Math.min(1.2, drag[3] - (e.clientY - drag[1]) * .012)); if (Deck.paused) cv.redraw?.(); } }; cv.onpointerup = cv.onpointercancel = () => drag = null;
  const turn = (S, t) => {
    const d = cv.clientWidth < 300 ? Math.max(2, Math.min(3, (devicePixelRatio || 1) * 1.5)) : 1.5, w = cv.clientWidth * d | 0, h = cv.clientHeight * d | 0; if (!w || !h) return; if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } g.viewport(0, 0, w, h);
    let k = 0; for (const [q, b, v] of S.hits) if (q <= t && t - q < .6 && b < 2) k = Math.max(k, v * Math.exp(-(t - q) * 6.5));
    const L = steady(S), q = L.find(q => t < q[1]) || L.at(-1); write(q[3]); g.uniform1f(U('W'), cv.clientWidth < 130 ? 0 : Math.max(0, Math.min(1, (t - q[0]) / .3 + (q === L[0] ? 1 : 0), (q[1] - t) / .2 + (q === L.at(-1) ? 1 : 0))));
    g.uniform2f(U('R'), w, h); g.uniform1f(U('T'), t * .9 + 2); g.uniform1f(U('B'), Deck.env('bass', t)); g.uniform1f(U('D'), k * Deck.vis.drums); g.uniform1f(U('O'), Deck.env('other', t)); g.uniform1f(U('X'), aim.x + t * .22 + Deck.env('vocals', t) * .25 + lean(S, t)); g.uniform1f(U('Y'), aim.y); g.uniform3fv(U('A'), rgb(S.a)); g.uniform3fv(U('C'), rgb(S.b)); g.drawArrays(g.TRIANGLES, 0, 3);
  };
  turn.free = () => g.getExtension('WEBGL_lose_context')?.loseContext(); return turn;
}

/* ---------- the board ---------- */
function music(root) {
  const cv = $$('canvas[data-m]', root), O = $('.orb canvas', root), turn = orb(O), go = $('.go', root); if (!turn) O.parentElement.classList.add('none');
  // While another song is being looked at, this one holds still.
  const draw = () => { if (peeking) return; const S = SONGS[song], t = Deck.shown; for (const x of cv) if (x.clientWidth > 4 && x.clientHeight > 4) { const [c, w, h] = ctx2(x); gear[x.dataset.m](c, w, h, S, t); } turn?.(S, t); const m = x => `${x / 60 | 0}:${String(x % 60 | 0).padStart(2, '0')}`; $('.time', root).textContent = `${m(t)} / ${m(Math.round(S.dur))}`; $('.line i', root).style.width = t / S.dur * 100 + '%'; };
  O.redraw = draw;
  const name = () => { const S = SONGS[song]; root.style.setProperty('--a', S.a); root.style.setProperty('--b', S.b); $('h1', root).textContent = S.title; $('.by', root).textContent = S.by; $$('.decks button', root).forEach((b, k) => b.setAttribute('aria-pressed', k === song)); draw(); };
  let raf = 0; const loop = () => { raf = 0; if (peeking) return; let move = !Deck.paused; for (const s of STEMS) { const d = (Deck.on(s) ? 1 : 0) - Deck.vis[s]; if (Math.abs(d) > .01) { Deck.vis[s] += d * .25; move = true; } else Deck.vis[s] = Deck.on(s) ? 1 : 0; } draw(); raf = move ? requestAnimationFrame(loop) : 0; }, kick = () => { raf ||= requestAnimationFrame(loop); };
  const state = () => { if (peeking) return; go.textContent = Deck.paused ? 'Play' : 'Pause'; kick(); };
  // The marks: pick one and only that part of the song is left. Pick it again and the rest comes back.
  const marks = $$('.marks button', root), only = s => { Deck.solo = Deck.solo === s ? null : s; Deck.mute = {}; Deck.levels(); }, lv = () => { marks.forEach((b, i) => { b.classList.toggle('off', !Deck.on(STEMS[i])); b.setAttribute('aria-pressed', Deck.solo === STEMS[i]); }); kick(); };
  marks.forEach((b, i) => b.onclick = () => only(STEMS[i]));
  for (const e of ['play', 'pause', 'seeked']) on(Deck, e, state); on(Deck, 'busy', () => { if (Deck.paused) go.textContent = 'Loading'; }); on(Deck, 'levels', lv); on(window, 'song', () => { if (!peeking) { name(); state(); } }); on(window, 'resize', draw); $$('[data-deck]', root).forEach(b => b.onclick = () => { const k = +b.dataset.deck; if (k !== song) pick(k); });
  go.onclick = toggleTape;
  const scrub = (el, f) => { let x0, t0; el.onpointerdown = e => { el.setPointerCapture(e.pointerId); x0 = e.clientX; t0 = Deck.shown; f(e, x0, t0, true); }; el.onpointermove = e => { if (e.buttons) f(e, x0, t0, false); }; };
  for (const q of ['.roll canvas', '.stems canvas']) scrub($(q, root), (e, x, t, first) => { const w = $('.roll canvas', root).clientWidth, sp = barLen(SONGS[song]) * 4; if (!first) Deck.currentTime = t - (e.clientX - x) / w * sp; });
  for (const q of ['.line', '.dots canvas']) scrub($(q, root), e => { const b = e.currentTarget.getBoundingClientRect(); Deck.currentTime = (e.clientX - b.left) / b.width * Deck.dur; });
  on(window, 'keydown', e => { if (/INPUT|BUTTON|A/.test(e.target.tagName) && e.key === ' ') return; if (e.key === ' ') { e.preventDefault(); toggleTape(); } if (e.key === 'ArrowRight') Deck.currentTime = Deck.shown + 2; if (e.key === 'ArrowLeft') Deck.currentTime = Deck.shown - 2; if ('1234'.includes(e.key)) only(STEMS[e.key - 1]); });
  const ro = new ResizeObserver(draw); cv.forEach(x => ro.observe(x)); gone.push(() => { cancelAnimationFrame(raf); ro.disconnect(); turn?.free(); });
  document.fonts.load('400 11px Martian').then(draw); lv(); state(); name();
}
