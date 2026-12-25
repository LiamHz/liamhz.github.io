
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const app = $('#app'), base = document.body.dataset.base, bundled = !!window.ASSETS; app.tabIndex = -1;
const asset = f => bundled ? ASSETS[f] : base + f;
const narrow = matchMedia('(max-width:860px)'), still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const play = v => { if (!still) v.play().catch(() => {}); };
// The page scrolls inside #app, not the window, so a post or pane opens over it without taking its scrollbar away. --sb is how wide that bar is here.
// Phones scroll the window as usual (their bars float), so there the page is held still behind a pane instead.
const gutter = () => document.documentElement.style.setProperty('--sb', narrow.matches ? '0px' : app.offsetWidth - app.clientWidth + 'px'); addEventListener('resize', gutter);
const hold = v => { document.documentElement.style.overflow = v && narrow.matches ? 'hidden' : ''; };
let gone = [];                                   // teardown for the page being left
const on = (t, e, f, o) => { t.addEventListener(e, f, o); gone.push(() => t.removeEventListener(e, f, o)); };

/* ---------- wall: shortest-column packing, gaps closed by growing the tile above ---------- */
function pack(wall) {
  const W = wall.clientWidth; if (!W) return;
  const min = +wall.dataset.min, cols = Math.max(2, Math.round(W / (min + 40))), gap = narrow.matches ? 4 : 5, cw = (W - gap * (cols - 1)) / cols;
  const extra = wall.classList.contains('labels') ? 26 : 0, H = Array(cols).fill(0), last = Array(cols).fill(null), runs = Array.from({ length: cols }, () => []);
  const list = $$('.tile', wall); 
  const queue = list.filter(t => !t.hidden), gapFor = () => { let g = 1e9; for (let c = 0; c + 2 <= cols; c++) g = Math.min(g, Math.abs(H[c] - H[c + 1])); return g; };
  while (queue.length) {
    // A double tile waits its turn if placing it now would leave a hole.
    let n = 0; if ((+queue[0].dataset.span > 1 || (cols === 2 && queue[0].matches('.q,.k'))) && gapFor() > cw * .3) n = Math.max(0, queue.findIndex(t => +t.dataset.span === 1 && !(cols === 2 && t.matches('.q,.k'))));
    const t = queue.splice(n, 1)[0];
    const span = cols === 2 && t.matches('.q,.k') ? 2 : +t.dataset.span; let at = 0, best = 1e9;
    for (let c = 0; c + span <= cols; c++) {
      const y = Math.max(...H.slice(c, c + span)), waste = span > 1 ? Math.abs(H[c] - H[c + 1]) : 0;
      if (y + waste * .6 < best - 1) { best = y + waste * .6; at = c; }
    }
    const y = Math.max(...H.slice(at, at + span)), w = cw * span + gap * (span - 1), h = w / +t.dataset.r + (t.classList.contains('m') ? extra : 0);
    for (let c = at; c < at + span; c++) if (H[c] < y && last[c]) { const l = last[c]; if (l.s === 1) l.t.style.height = (l.h + y - H[c]) + 'px'; }
    t.style.cssText = `left:${at * (cw + gap)}px;top:${y}px;width:${w}px;height:${h}px`;
    for (let c = at; c < at + span; c++) { H[c] = y + h + gap; last[c] = { t, h, s: span }; if (span > 1) runs[c] = []; else runs[c].push(t); }
  }
  // End flush: each short column shares its gap out among the single tiles at its foot.
  const foot = Math.max(...H);
  runs.forEach((r, c) => { const add = (foot - H[c]) / (r.length || 1); r.forEach((t, k) => { t.style.top = parseFloat(t.style.top) + add * k + 'px'; t.style.height = parseFloat(t.style.height) + add + 'px'; }); });
  wall.style.height = foot - gap + 'px'; setPoster(); document.fonts.ready.then(setPoster); if (wall.dataset.flair !== undefined) flair(wall);
}

// Stretch the poster word to the exact height of its field, whatever the packing gives it.
function setPoster() { for (const b of $$('[data-tall]')) { const p = b.parentElement; b.style.transform = ''; b.style.transform = `scaleY(${(p.clientHeight - p.clientWidth * .036) / (b.offsetHeight || 1)})`; } }

/* ---------- a post's pictures, cut like an animatic: slide along the title to scrub, rest and it plays ---------- */
function reel(box, row, files, wide) {
  if (!wide) { box.innerHTML = `<img src="${files[0]}" alt="">`; return null; }
  box.innerHTML = `<div class="cut">${files.map(f => `<img src="${f}" alt="">`).join('')}</div><div class="ticks">${'<s></s>'.repeat(files.length)}</div>`;
  const im = $$('img', box), tk = $$('.ticks s', box); let at = -1, idle;
  const go = i => { if (i !== at) { at = i; im.forEach((x, k) => x.className = k === i ? 'on' : ''); tk.forEach((x, k) => x.className = k === i ? 'on' : ''); } clearTimeout(idle); if (!still) idle = setTimeout(() => go((at + 1) % files.length), 1100); };
  let x0 = null; const move = e => { if (e.pointerType !== 'mouse') return; if (x0 === null) { x0 = e.clientX; return; } if (Math.abs(e.clientX - x0) < 6) return; x0 = e.clientX; const b = row.getBoundingClientRect(); go(Math.max(0, Math.min(files.length - 1, (e.clientX - b.left) / b.width * files.length | 0))); };
  row.addEventListener('pointermove', move); go(0);
  return () => { clearTimeout(idle); row.removeEventListener('pointermove', move); };
}

/* ---------- a title's preview: its picture fills the main area, the opening sits in the middle ---------- */
// Zoom, and how far down the picture its subject sits.
const FOCUS = { onemore: [1.1, .55], 'j-milk': [1.05, .36], 'ls-2': [1.15, .45], 'p-fight-0': [1.05, .46], mielgo: [1.14, .42], 'p-pov-0': [1.1, .42] };
// The preview and the open post share one layout, so a click only opens the sheet out: words and picture slide left together, and nothing moves up or down.
const shots = slug => $(`.rail [data-lead="${slug}"]`, app).dataset.pics.split(',').map(f => { const [z, y] = FOCUS[f.match(/([\w-]+)\.\w+$/)[1]] || [1, .45]; return `<img src="${asset(f)}" alt="" style="--z:${z};--f:${y}">`; }).join('');
const hydrate = root => { if (bundled) for (const a of ['src', 'poster', 'data-src', 'data-flip']) $$(`[data-a-${a}]`, root).forEach(e => e.setAttribute(a, ASSETS[e.getAttribute('data-a-' + a)])); };
// The wall's own visualizer: 'short' is half the height. 'tall' is still styled, with every piece of the full player in it.
const SIZE = 'short';
// Run something that hooks itself up, and get back what unhooks it.
const scoped = fn => { const keep = gone; gone = []; fn(); const mine = gone; gone = keep; return () => mine.forEach(f => f()); };
const floor = (who, f) => on(window, 'preview', e => { if (e.detail !== who) f(); }), take = who => dispatchEvent(new CustomEvent('preview', { detail: who }));   // one preview at a time
let quiet = null;                                // the row that was just clicked shut: no preview from it until the pointer has left
let calm = false;                                // just back from a post: no preview until the pointer moves
let held = null;                                 // the preview on screen when a post is clicked
// Hovering works the same over the wall and over an open post: there, `host` is its dialog, and the page in it fades instead of the wall.
function leads(rail = $('.rail', app), box = $('.lead', app), host = app) {
  if (!box || !rail || !$('template[data-post]', app)) return;
  const shot = $('.shot', box), sheet = $('.sheet', box); let row = null, timer, x0 = 0, lx = 0, ly = 0;
  const cut = i => $$('img', shot).forEach((m, k) => m.className = k === i ? 'on' : '');
  const hide = () => { clearTimeout(timer); if (!row) return; row.classList.remove('on'); row = null; box.hidden = true; cover(false); }, inner = host !== app, cover = v => inner ? host.classList.toggle('faded', v) : $('.wall', app)?.classList.toggle('dim', v);
  floor('post', hide); gone.push(hide);
  const show = r => {
    clearTimeout(timer); if (row === r || !inner && pane) return; if (r.classList.contains('reading')) return hide(); if (quiet === r.dataset.lead) return; take('post'); row?.classList.remove('on'); row = r; r.classList.add('on');
    box.dataset.post = r.dataset.lead; shot.innerHTML = shots(r.dataset.lead); cut(0);
    sheet.replaceChildren($(`template[data-post="${r.dataset.lead}"]`, app).content.cloneNode(true)); $$('a', sheet).forEach(l => l.replaceWith(...l.childNodes)); hydrate(sheet); sheet.href = r.href; box.hidden = false;
    cover(true); const H = box.offsetHeight; box.style.setProperty('--y', Math.max(12, Math.min(r.getBoundingClientRect().top - 12, innerHeight - H - 12)) + 'px');
  };
  // Keep the preview up until the post has opened over it.
  const keep = () => { if (box.hidden) return; clearTimeout(timer); held = { slug: box.dataset.post, at: $$('img', shot).findIndex(m => m.className), sheet: sheet.getBoundingClientRect(), words: $('.post', sheet).getBoundingClientRect().left, card: { h1: $('h1', sheet).getBoundingClientRect().top, cover: shot.getBoundingClientRect() }, box: box.getBoundingClientRect(), hide }; const h = held; setTimeout(() => { if (held === h) { held = null; hide(); } }, 500); };
  const leave = () => { clearTimeout(timer); timer = setTimeout(hide, 240); };
  rail.addEventListener('pointermove', e => { lx = e.clientX; ly = e.clientY; });
  for (const r of $$('[data-lead]', rail)) {
    if (r.hasAttribute('aria-current')) continue;
    // A short wait before the first one, so crossing the index doesn't flash. After that, titles cut straight from one to the next.
    const enter = e => { if (e.pointerType !== 'mouse' || narrow.matches || calm) return; const across = e.clientX - lx > Math.abs(e.clientY - ly) * .5; x0 = e.clientX; clearTimeout(timer); if (row && !across) show(r); else timer = setTimeout(() => show(r), row ? 160 : 90); }; r.addEventListener('pointerenter', enter); r.addEventListener('pointermove', e => { if (calm && (e.movementX || e.movementY)) { calm = false; enter(e); } });   // heading right, towards the sheet, doesn't switch titles
    r.addEventListener('pointermove', e => { if (row !== r || Math.abs(e.clientX - x0) < 8) return; x0 = e.clientX; const b = r.getBoundingClientRect(), n = shot.children.length; cut(Math.max(0, Math.min(n - 1, (e.clientX - b.left) / b.width * n | 0))); });
    r.addEventListener('pointerleave', () => { quiet = null; leave(); });
    r.addEventListener('focus', () => { if (!narrow.matches && r.matches(':focus-visible')) show(r); }); r.addEventListener('blur', leave);
    r.addEventListener('click', e => { if (inner && r.classList.contains('reading')) { e.preventDefault(); quiet = r.dataset.lead; leavePane(); } else keep(); });   // the open one closes
  }
  sheet.addEventListener('pointerenter', () => clearTimeout(timer)); sheet.addEventListener('pointerleave', leave); sheet.addEventListener('click', keep);
  on(window, 'keydown', e => { if (e.key === 'Escape') hide(); }); gone.push(() => clearTimeout(timer));
}

/* ---------- a small card opens the article it was cut from, on that passage ---------- */
function cards() {
  $$('.bk[data-read]', app).forEach(b => b.onclick = () => {
    const t = $(`template[data-read-id="${b.dataset.read}"]`, app), d = document.createElement('dialog'), at = +b.dataset.at; d.className = 'read'; d.setAttribute('aria-label', t.dataset.title);
    d.innerHTML = `<div class="scroll" tabindex="-1"><button class="out">${BACK}</button><article></article></div>`; $('article', d).append(t.content.cloneNode(true)); hydrate(d); document.body.append(d);
    const words = b.dataset.t.replace(/\s+/g, ' ').slice(0, 60), hit = $$('article>ol>li', d)[at], p = $$('p', hit).find(p => p.textContent.replace(/[\s⁠]+/g, m => m.includes('⁠') ? '' : ' ').includes(words)); hit.classList.add('hit'); p?.classList.add('passage');
    const shut = () => { if (still) return d.close(); d.inert = true; d.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 110, fill: 'forwards' }).onfinish = () => d.close(); };
    d.onclose = () => { d.remove(); hold(false); b.focus({ preventScroll: true }); }; d.oncancel = e => { e.preventDefault(); shut(); }; d.onclick = e => { if (e.target === d) shut(); }; $('.out', d).onclick = shut; $$('.more a[href*="#"]', d).forEach(a => a.onclick = () => d.close());
    d.showModal(); hold(true); const s = $('.scroll', d); s.focus({ preventScroll: true });
    const go = () => { const y = (p || hit).getBoundingClientRect().top - s.getBoundingClientRect().top + s.scrollTop; s.scrollTop = at ? y - s.clientHeight * .26 : 0; }; go(); $$('img', d).forEach(i => i.complete || (i.onload = go));
    if (!still) d.animate([{ transform: 'translateY(6px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 150, easing: 'ease-out' });
  });
}

/* ---------- the compact left column: beside a post and beside the player. It opens under the pointer. ---------- */
// Returns shut(), which folds it now and waits for the pointer to leave before it may open again.
function fold(r, start = true) {
  // It arrives open, as it was on the wall, and folds. If the pointer is still resting on it, it waits until the pointer has left once.
  let armed = false, over = false, timer, rest; const stop = new AbortController(), o = { signal: stop.signal };
  r.classList.add('fold'); if (start && !still) { r.classList.add('open'); r.offsetWidth; } const t0 = setTimeout(() => r.classList.remove('open'), 0);
  const set = v => { r.classList.toggle('open', v); if (!v && r.scrollTop) r.scrollTo({ top: 0, behavior: still ? 'auto' : 'smooth' }); }, open = v => { clearTimeout(timer); timer = setTimeout(() => set(v), v ? 25 : 90); };
  addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || narrow.matches) return; const now = r.contains(e.target) || !!e.target.closest?.('.lead,.stage'), at = e.target.closest?.('.row'); rest ??= at; if (!now || at && at !== rest) armed = true; if (armed && now !== over) { over = now; open(over); } }, o);
  r.addEventListener('focusin', e => { if (e.target.matches(':focus-visible')) open(true); }, o); r.addEventListener('focusout', e => { if (!r.contains(e.relatedTarget) && !over) open(false); }, o);
  document.addEventListener('pointerleave', () => { over = false; open(false); }, o);
  return { shut() { clearTimeout(timer); rest = null; armed = over = false; set(false); }, stop() { stop.abort(); clearTimeout(t0); clearTimeout(timer); } };
}
// A post sits in a dialog above the page, so it gets a copy of the column with the same rows at the same heights.
function paneRail(d) {
  const own = $('.rail', app), r = own.cloneNode(true); r.classList.remove('has-active'); $$('.on,.playing', r).forEach(e => e.classList.remove('on', 'playing'));
  const b = document.createElement('button'); b.className = 'home-back'; b.innerHTML = BACK; b.onclick = leavePane; r.prepend(b);
  $('.name', r).onclick = e => { e.preventDefault(); leavePane(); };
  const a = $$('canvas', own); $$('canvas', r).forEach((c, i) => { if (a[i].width) c.getContext('2d').drawImage(a[i], 0, 0); });
  d.prepend(r); const y = own.scrollTop, f = fold(r); own.classList.add('away');
  if (y) requestAnimationFrame(() => { r.scrollTop = y; r.scrollTo({ top: 0, behavior: still ? 'auto' : 'smooth' }); });
  // Its rows preview and open just as they do on the wall.
  const lead = $('.lead', app).cloneNode(true), stage = $('.stage', app); lead.hidden = true; d.append(lead);
  const mark = () => { r.style.setProperty('--a', SONGS[song].a); $$('.song', r).forEach(b => b.classList.toggle('cur', !!pane?.music && !peeking && +b.dataset.song === song)); };
  const un = scoped(() => { tapes(r); leads(r, lead, d); previews(r, d); on(window, 'song', mark); });
  // leave() opens it back out into the wall's own column; done() hands over.
  return { mark, shut: f.shut, stop() { un(); if (stage.parentElement === d) app.append(stage); f.stop(); }, leave() { r.classList.add('open', 'going'); if (y) r.scrollTo({ top: y, behavior: 'smooth' }); }, done() { if (!pane?.rail) own.classList.remove('away'); } };
}

/* ---------- rail previews ---------- */
// Launch previews play with sound. A browser refuses that until the first click or key press on the page, so until then they run silent and pick
// the sound up at that first press. The speaker on the video turns it off for good. A song that is playing keeps the floor.
let loud = true; try { loud = localStorage.sound !== 'off'; } catch {}
function voice(t, on) {
  const v = $('video', t); clearInterval(v._f); if (!on) { v.pause(); v.muted = true; return; }
  const quiet = () => { v.muted = true; t.classList.add('quiet'); play(v); };
  if (!$('.snd', t) || !loud || !Deck.paused || still) return quiet();
  v.muted = false; v.volume = 0; t.classList.remove('quiet');
  v.play().then(() => { v._f = setInterval(() => { v.volume = Math.min(.7, v.volume + .07); if (v.volume >= .7) clearInterval(v._f); }, 30); }).catch(() => { if (t.classList.contains('on')) quiet(); });
}
function previews(rail = $('.rail', app), host = app) {
  const stage = $('.stage', app); if (!stage || !rail) return;
  const inner = host !== app, frames = $('.frames', stage), cover = v => { if (inner) return host.classList.toggle('faded', v); $$('.wall', app).forEach(w => w.classList.toggle('off', v)); }; let row = null, timer, clear = null;
  const hide = () => { clearTimeout(timer); if (!row) return; clear?.(); clear = null; row.classList.remove('on'); rail.classList.remove('has-active'); stage.classList.remove('on', 'songs'); cover(false); $$('main > :not(.wall)', app).forEach(m => m.style.opacity = ''); $$('.tweet.on', stage).forEach(t => { t.classList.remove('on'); voice(t, false); }); if (row.dataset.song) unpeek(); row = null; };
  floor('stage', hide); gone.push(hide);
  const show = r => {
    clearTimeout(timer); if (row === r || !inner && pane) return; if (r.classList.contains('cur')) return hide(); const { tweet, frames: fr, song: sg } = r.dataset; if (sg && quiet === 'song' + sg) return; take('stage'); hide(); row = r;
    frames.innerHTML = ''; frames.className = 'frames' + (rail.contains(r) ? '' : ' shelfthumb');
    if (tweet) { const t = $('#tw-' + tweet, stage), v = $('video', t); t.classList.add('on'); v.currentTime = 0; voice(t, true); }
    if (fr) clear = reel(frames, r, fr.split(',').map(asset), rail.contains(r));
    if (sg) { peek(+sg); stage.classList.add('songs'); }
    stage.classList.add('on');
    if (rail.contains(r)) { r.classList.add('on'); rail.classList.add('has-active'); }
    if (narrow.matches) { r.after(stage); stage.style.cssText = ''; }
    else {
      if (stage.parentElement !== host) host.append(stage);
      const inRail = rail.contains(r), b = r.getBoundingClientRect(), h = sg ? $('.songcard', stage).offsetHeight : tweet ? 512 : inRail ? frames.offsetHeight : 200;
      cover(true); if (inRail && !inner) $$('main > :not(.wall)').forEach(m => m.style.opacity = .07);
      stage.style.top = Math.max(12, Math.min(b.top - (tweet || sg ? 12 : 0), innerHeight - h - 12)) + 'px';
      stage.style.left = inRail ? '' : Math.min(b.right + 24, innerWidth - 372) + 'px';
    }
  };
  const leave = () => { clearTimeout(timer); timer = setTimeout(hide, 200); }, open = () => $('.tweet.on', stage);
  $$('.snd', stage).forEach(b => b.onclick = e => { e.preventDefault(); e.stopPropagation(); const t = open(); loud = t.classList.contains('quiet'); try { localStorage.sound = loud ? 'on' : 'off'; } catch {} voice(t, true); });
  for (const e of ['click', 'keydown']) on(window, e, q => { const t = open(); if (t && loud && t.classList.contains('quiet') && !q.target.closest?.('.snd,a')) voice(t, true); });
  let lx = 0, ly = 0; rail.addEventListener('pointermove', e => { lx = e.clientX; ly = e.clientY; });
  for (const r of [...$$('[data-tweet],[data-song]', rail), ...inner ? [] : $$('[data-frames]', app)]) {
    // Heading right, towards the card, doesn't switch rows.
    r.addEventListener('pointerenter', e => { if (e.pointerType !== 'mouse' || narrow.matches || calm) return; const across = row && e.clientX - lx > Math.abs(e.clientY - ly) * .5; clearTimeout(timer); if (across || r.dataset.song && !row) timer = setTimeout(() => show(r), across ? 160 : 90); else show(r); });
    r.addEventListener('pointermove', e => { if (calm && (e.movementX || e.movementY)) { calm = false; if (e.pointerType === 'mouse' && !narrow.matches) show(r); } });
    r.addEventListener('pointerleave', e => { quiet = null; if (e.pointerType === 'mouse' && !narrow.matches) leave(); });
    r.addEventListener('focus', () => { if (!narrow.matches && r.matches(':focus-visible')) show(r); });
    r.addEventListener('blur', () => { if (!narrow.matches) leave(); });
    // Touch: first tap on a launch opens the preview, the preview itself opens the post.
    if (r.dataset.tweet) r.addEventListener('click', e => { if (narrow.matches || !matchMedia('(hover:hover)').matches) { e.preventDefault(); row === r ? hide() : show(r); } });
  }
  on(stage, 'pointerenter', () => clearTimeout(timer)); on(stage, 'pointerleave', e => { if (row && e.pointerType === 'mouse') leave(); }); on(window, 'opened', hide);
  on(window, 'keydown', e => { if (e.key === 'Escape') hide(); });
}

/* ---------- music ---------- */
const RED = '#f5310b', INK = '#0c0c0c';
const ctx2 = cv => { const d = Math.min(2, devicePixelRatio || 1), w = cv.clientWidth, h = cv.clientHeight; if (cv.width !== w * d | 0) cv.width = w * d; if (cv.height !== h * d | 0) cv.height = h * d; const c = cv.getContext('2d'); c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, w, h); return [c, w, h]; };
function wave(cv, t, S) {
  const [c, w, h] = ctx2(cv), P = S.peaks, n = Math.floor(w / 3), s = w / n;
  for (let i = 0; i < n; i++) { const p = Math.max(...P.slice(i / n * P.length | 0, ((i + 1) / n * P.length | 0) + 1)); c.fillStyle = t > 0 && i / n < t / S.dur ? S.a : '#8a8a8a'; const H = Math.max(1, p * h * .96); c.fillRect(i * s, (h - H) / 2, 1.5, H); }
}
let song = 0;
const toggleTape = () => Deck.paused ? Deck.play() : Deck.pause();
// A new song starts whole: no part left soloed from the last one.
const pick = k => { if (k === song) return toggleTape(); Deck.pause(); Deck.whole(); song = k; Deck.at = 0; Deck.touched = true; dispatchEvent(new Event('song')); Deck.play(); };
// The wall's own player and a hovered song go round; the full one moves on to the next song.
Deck.addEventListener('ended', () => { if (peeking?.busy) peeking.again = true; else if (pane?.music && !peeking) pick((song + 1) % SONGS.length); else Deck.play(); });
/* Hovering a song. Everything that draws reads the song being looked at, so that changes for as long as the card is up, and goes back after.
   It plays from the start, as launch videos do. If a song is already playing, or sound is off, the card runs silently on its own clock and the player is left alone. */
let peeking = null;
const news = () => dispatchEvent(new Event('song'));
function peek(k) {
  const p = peeking = { k, song, at: Deck.currentTime, touched: Deck.touched, busy: !Deck.paused };
  if (!(p.busy && k === song)) { song = k; Deck.ghost = performance.now() - (p.busy || k !== p.song ? 0 : p.at * 1e3); if (!p.busy && loud && !still && navigator.userActivation?.hasBeenActive !== false) p.timer = setTimeout(() => { p.sound = true; Deck.play(); }, 220); }
  news();
}
// Done looking: put the player back as it was, or, if the song was clicked, keep it.
function unpeek(stay) {
  const p = peeking; if (!p) return; clearTimeout(p.timer); peeking = null;
  if (stay) { if (p.k !== p.song) { if (p.busy) Deck.pause(); Deck.whole(); } return news(); }
  if (p.sound) Deck.pause(); Deck.ghost = 0; song = p.song; if (!p.busy) { Deck.at = p.at; Deck.touched = p.touched; } if (p.again) { Deck.at = 0; Deck.play(); } news();
}
// A song opens in the full player, out of whichever small one was clicked. The one that is open closes.
function openSong(k, from) {
  const was = peeking ? peeking.song : song, open = pane?.music;
  if (open && k === was) { unpeek(); quiet = 'song' + k; return leavePane(); }
  const src = from || ($('.stage.songs') && peeking?.k === k ? $('.songcard') : null);
  if (peeking?.k === k) unpeek(true); else { unpeek(); if (k !== song) { Deck.pause(); Deck.whole(); song = k; Deck.at = 0; Deck.touched = true; news(); } }
  if (Deck.paused) Deck.play();
  const h = 'music/' + SONGS[k].k; if (!$('.home', app)) { location.href = bundled ? '#/' + h : `${base}index.html#${h}`; return; }
  if (open) { pane.rail.shut(); if (src) morph(src, pane.d); dispatchEvent(new Event('opened')); } else { grown = src; nav(h); }
}
let grown = null;                                // the small player the full one grows out of
const PARTS = { pic: '.pic', stems: '.stems canvas', roll: '.roll canvas', orb: '.orb canvas', dots: '.dots canvas', scope: '.scope canvas', spectrum: '.spec canvas', vector: '.vec canvas' };
// Each small piece grows into its big one, inside an edge that runs from the group's to the page's. Back does the same the other way.
function morph(src, d, back) {
  if (still) return; const s = $('.scroll', d), q = s.getBoundingClientRect(), c = $('.kg', src).getBoundingClientRect(), o = { duration: back ? 280 : 340, easing: 'cubic-bezier(.25,.7,.25,1)', fill: back ? 'forwards' : 'none' }, run = (e, a, b) => e.animate(back ? [b, a] : [a, b], o);
  const L = Object.entries(PARTS).map(([k, sel]) => [$(`[data-v=${k}]`, src).getBoundingClientRect(), $(sel, s)]).map(([a, e]) => [a, e, e.getBoundingClientRect()]);
  run(s, { clipPath: `inset(${c.top - q.top}px ${q.right - c.right}px ${q.bottom - c.bottom}px ${c.left - q.left}px)` }, { clipPath: 'inset(0)' });
  for (const [a, e, b] of L) if (b.width) a.width ? run(e, { transformOrigin: '0 0', transform: `translate(${a.left - b.left}px,${a.top - b.top}px) scale(${a.width / b.width},${a.height / b.height})` }, { transformOrigin: '0 0', transform: 'none' }) : run(e, { opacity: 0 }, { opacity: 1 });
  { const a = $('.grow', src).getBoundingClientRect(), e = $('.shrink', s), b = e.getBoundingClientRect(); if (a.width && b.width) run(e, { transform: `translate(${a.left + a.width / 2 - b.left - b.width / 2}px,${a.top + a.height / 2 - b.top - b.height / 2}px) scale(.5)` }, { transform: 'none' }); }
  $$('header,.line,.marks', s).forEach(e => run(e, { opacity: 0 }, { opacity: 1 }));
}
function tapes(root = app) {
  const cvs = $$('[data-tape]', root), live = () => peeking?.busy ? peeking.song : song; if (!cvs.length) return; let raf = 0;
  const paint = () => cvs.forEach(c => { if (c.clientWidth <= 4) return; const k = +c.dataset.track; wave(c, k === live() && Deck.touched ? Deck.currentTime : 0, SONGS[k]); });
  const mark = () => { $$('[data-song]', root).forEach(b => b.classList.toggle('playing', +b.dataset.song === live() && !Deck.paused)); };
  const loop = () => { paint(); raf = Deck.paused ? 0 : requestAnimationFrame(loop); };
  for (const e of ['play', 'pause', 'seeked']) on(Deck, e, () => { mark(); raf ||= requestAnimationFrame(loop); });
  on(window, 'song', () => { mark(); paint(); });
  cvs.forEach(c => { const o = new ResizeObserver(paint); o.observe(c); gone.push(() => o.disconnect()); });
  $$('[data-song]', root).forEach(b => b.onclick = () => openSong(+b.dataset.song));
  $$('[data-player]', root).forEach(a => a.onclick = e => { e.preventDefault(); openSong(peeking ? peeking.song : song); });
  gone.push(() => cancelAnimationFrame(raf)); mark(); document.fonts.ready.then(paint); loop();
}

/* ---------- the small visualizer: iPod Touch on the wall, and any song as a card when it is hovered. The stems mute, the title plays, the rest opens the full player. ---------- */
function viz(root, card) {
  if (!root) return; if (!card) for (const s of STEMS) Deck.vis[s] = 1;
  // Both read the one deck, so only the one in view draws.
  const mine = () => card ? !!peeking : !peeking && song === 0 && !pane?.music;
  const cv = $$('canvas', root), hit = $('.hit', root), kt = $('.kt', root), mutes = $$('.mutes button', root), O = cv.find(c => c.dataset.v === 'orb'); let raf = 0, seen = true, turn;
  const draw = () => { if (!mine()) return; const S = SONGS[song], t = Deck.shown; for (const c of cv) if (c.clientWidth > 4) { if (c === O) { turn ??= orb(O) || (() => {}); turn(S, t); continue; } const [x, w, h] = ctx2(c); gear[c.dataset.v](x, w, h, S, t); } };
  // A muted part eases out of everything that listens to it.
  const loop = () => { raf = 0; if (!mine()) return; let move = !Deck.paused || !!Deck.ghost; for (const s of STEMS) { const to = Deck.on(s) ? 1 : 0, d = to - Deck.vis[s]; if (Math.abs(d) > .01) { Deck.vis[s] += d * .25; move = true; } else Deck.vis[s] = to; } if (seen || !move) draw(); if (move) raf = requestAnimationFrame(loop); }, kick = () => { raf ||= requestAnimationFrame(loop); };
  const fit = () => { root.dataset.size = SIZE; root.dataset.r = SIZE === 'short' ? 2 : 1; state(); };
  const state = () => {
    if (!mine()) return; const S = SONGS[song], going = !Deck.paused; root.classList.toggle('playing', going || !!Deck.ghost && card); root.classList.remove('busy'); $('.kt span', root).textContent = card ? `${S.title}, ${S.by}` : S.title;
    hit.setAttribute('aria-label', `Open ${S.title}`); kt.setAttribute('aria-label', `${going ? 'Pause' : 'Play'} ${S.title}`);
    mutes.forEach((b, i) => { const off = !Deck.on(STEMS[i]); b.classList.toggle('off', off); b.setAttribute('aria-pressed', off); b.setAttribute('aria-label', `${off ? 'Unmute' : 'Mute'} ${['vocals', 'drums', 'bass', 'everything else'][i]}`); }); kick();
  };
  hit.onclick = $('.grow', root).onclick = () => openSong(song, root); if (!card) kt.onclick = toggleTape; O.redraw = draw;
  mutes.forEach((b, i) => b.onclick = () => { Deck.mute[STEMS[i]] = !Deck.mute[STEMS[i]]; Deck.levels(); });
  for (const e of ['play', 'pause', 'seeked', 'levels']) on(Deck, e, state); on(window, 'song', state); on(Deck, 'busy', () => { if (mine() && !card) root.classList.add('busy'); });
  const ro = new ResizeObserver(draw), io = new IntersectionObserver(e => { seen = e[0].isIntersecting; if (seen) draw(); }); ro.observe(root); io.observe(root);
  gone.push(() => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); turn?.free?.(); }); document.fonts.load('400 11px Martian').then(draw); fit();
}

/* ---------- boards that play: scrub with the pointer, tick over on their own ---------- */
function flips() {
  for (const cv of $$('canvas[data-flip]', app)) {
    const tile = cv.parentElement, ticks = $$('.ticks s', tile), im = new Image(); let at = -1, held = false, seen = false;
    const show = i => { if (!im.naturalWidth || (i === at && cv._w === cv.clientWidth)) return; at = i; cv._w = cv.clientWidth; const [c, w, h] = ctx2(cv), fw = im.naturalWidth / 4, fh = im.naturalHeight / 3, k = Math.max(w / fw, h / fh); c.drawImage(im, i % 4 * fw, (i / 4 | 0) * fh, fw, fh, (w - fw * k) / 2, (h - fh * k) / 2, fw * k, fh * k); ticks.forEach((s, j) => s.className = j === i ? 'on' : ''); };
    im.onload = () => show(0); im.src = cv.dataset.flip;
    tile.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; held = true; const b = tile.getBoundingClientRect(); show(Math.max(0, Math.min(11, (e.clientX - b.left) / b.width * 12 | 0))); });
    tile.addEventListener('pointerleave', () => { held = false; });
    const io = new IntersectionObserver(e => { seen = e[0].isIntersecting; }); io.observe(tile);
    const ro = new ResizeObserver(() => show(Math.max(0, at))); ro.observe(cv);
    const t = setInterval(() => { if (!still && !held && seen) show((at + 1) % 12); }, 650); gone.push(() => { clearInterval(t); io.disconnect(); ro.disconnect(); });
  }
}

/* ---------- shelf ---------- */
function shelf() {
  const q = $('.find'); if (!q) return;
  const rtf = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });
  for (const t of $$('.shelf time')) { const d = Math.round((Date.parse(t.dateTime) - Date.now()) / 864e5); t.title = t.dateTime; t.textContent = d > -31 ? rtf.format(Math.min(0, d), 'day') : d > -365 ? rtf.format(Math.round(d / 30.4), 'month') : rtf.format(Math.trunc(d / 365), 'year'); }
  q.oninput = () => { const w = q.value.toLowerCase().split(/\s+/); $$('.shelf li').forEach(l => l.hidden = !w.every(x => l.textContent.toLowerCase().includes(x))); };
}

/* ---------- reading pane: a tile opens into the post, back closes it ---------- */
// A post takes the whole screen but for the compact column on the left, which is the way back.
let pane = null;
const reading = slug => $$('.rail [data-lead]').forEach(r => r.classList.toggle('reading', r.dataset.lead === slug));
function closePane(now = still) {
  if (!pane) return;
  calm = true; addEventListener('pointermove', e => { if (!e.target.closest?.('.rail')) calm = false; }, { once: true });
  const p = pane; p.stop(); p.rail?.stop(); pane = null; reading(); p.d.classList.remove('solid', 'faded');
  // Back on the wall, iPod Touch plays on in its group. Any other song stops, since nothing there could pause it.
  const vz = $('.wall .viz', app), b = vz?.getBoundingClientRect(), home = p.music && !song && b && b.bottom > 80 && b.top < innerHeight - 80 && !narrow.matches; if (song || !p.music) Deck.pause(); if (song) { song = 0; Deck.at = 0; Deck.touched = false; } Deck.whole(); news();
  const end = () => { p.d.close(); p.d.remove(); p.rail?.done(); if (!pane) p.from?.focus({ preventScroll: true }); };
  hold(false); document.title = p.title;
  if (now) return end();
  const out = (e, ms) => e.animate([{ opacity: 1 }, { opacity: 0 }], { duration: ms, easing: 'cubic-bezier(.4,0,.6,1)', fill: 'forwards' }); p.d.inert = true;
  // The post fades while the column widens back to the size it has on the wall.
  if (p.rail && !narrow.matches) { p.rail.leave(); if (home) morph(vz, p.d, true); else out($('.scroll', p.d), 160); setTimeout(end, 300); } else out(p.d, 160).onfinish = end;
}
// Posts and the player share one dialog, so going from one to another keeps the column where it is.
function room(title) {
  const d = pane?.d || document.createElement('dialog'); if (pane) pane.stop(); else { d.className = 'pane'; document.body.append(d); }
  d.classList.remove('faded'); d.setAttribute('aria-label', title); $('.scroll', d)?.remove(); return d;   // unfaded first, so what opens arrives solid
}
function raise(d, swap) {
  if (swap) { pane.rail.shut(); return pane.rail; }
  const side = paneRail(d); d.showModal(); hold(true); setTimeout(() => { if (pane?.d === d) d.classList.add('solid'); }, still ? 0 : 350);   // white behind it once it has opened, for fading over
  d.onclick = e => { if (e.target === d) leavePane(); }; d.oncancel = e => { e.preventDefault(); leavePane(); }; return side;
}
function openPane(slug, from) {
  Deck.pause();
  const all = $$('template[data-post]', app), i = all.findIndex(t => t.dataset.post === slug), t = all[i]; if (!t) return;
  const swap = !!pane, d = room(t.dataset.title), nx = all[(i + 1) % all.length], href = s => (bundled ? '#/read/' : '#read/') + s;
  d.insertAdjacentHTML('beforeend', `<div class="scroll" tabindex="-1"><div class="up"><button>${BACK}</button></div><div class="top" data-post="${slug}"><div class="shot">${shots(slug)}</div><span class="grain"></span></div><div class="page"><a class="next" href="${href(nx.dataset.post)}"><i>Next</i>${nx.dataset.title}</a></div></div>`);
  const pre = held?.slug === slug ? held : null; $$('.top img', d)[pre?.at > 0 ? pre.at : 0].className = 'on';
  $('.page', d).prepend(t.content.cloneNode(true));
  $('.up button', d).onclick = leavePane;
  const side = raise(d, swap);
  if (!still && (pre || !swap)) {
      $('.up button', d).animate([{ opacity: 0 }, { opacity: 0, offset: .55 }, { opacity: 1 }], { duration: 380 });
      const o = { duration: 280, easing: 'cubic-bezier(.25,.7,.25,1)' }, W = innerWidth, H = innerHeight, b = from?.getBoundingClientRect();
      if (pre) {   // the card slides over and opens out: its edges run to the page's, and its picture and words travel with them
        const q = $('.scroll', d).getBoundingClientRect(), t = $('.top', d).getBoundingClientRect(), s = pre.box, c = pre.card.cover, k = c.width / t.width, w = $('.page .post', d), dx = pre.words - w.getBoundingClientRect().left, dy = pre.card.h1 - $('h1', w).getBoundingClientRect().top; o.duration = 320;
        $('.scroll', d).animate([{ clipPath: `inset(${s.top - q.top}px ${q.right - s.right}px ${q.bottom - s.bottom}px ${s.left - q.left}px)` }, { clipPath: `inset(0 ${q.width - $('.scroll', d).clientWidth}px 0 0)` }], o);
        $('.page', d).animate([{ transform: `translateY(${dy}px)` }, { transform: 'none' }], o); $$('.page .post,.next', d).forEach(e => e.animate([{ transform: `translateX(${dx}px)` }, { transform: 'none' }], o));
        const mid = ($('.page', d).offsetTop + $('.top', d).offsetTop) / 2;
        if (narrow.matches) $('.top .shot', d).animate([{ transform: `translate(${c.right - t.right}px,${c.top + c.height / 2 - mid}px) scale(${k})` }, { transform: 'none' }], o);
        else $('.top', d).animate([{ transformOrigin: '0 0', transform: `translate(${c.left - t.left}px,${c.top - t.top}px) scale(${k},${c.height / t.height})` }, { transformOrigin: '0 0', transform: 'none' }], o);
      } else if (b && b.width && from.closest('.wall')) { const s = $('.scroll', d), q = s.getBoundingClientRect(); s.animate([{ clipPath: `inset(${Math.max(0, b.top - q.top)}px ${Math.max(0, W - b.right)}px ${Math.max(0, H - b.bottom)}px ${Math.max(0, b.left - q.left)}px)` }, { clipPath: 'inset(0)' }], o); }
      else if (b) $('.scroll', d).animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200 });
  }
  reading(slug);
  pane = { slug, d, rail: side, from: swap ? pane.from : from, title: swap ? pane.title : document.title, depth: swap ? pane.depth + 1 : 1, stop: enliven(d) };
  document.title = t.dataset.title + ', Liam Hinzman'; $('.scroll', d).scrollTop = 0; $('.scroll', d).focus({ preventScroll: true }); if (held) { const h = held; held = null; swap || still ? h.hide() : setTimeout(h.hide, 330); } side.mark();
}
/* ---------- the full player ---------- */
function openMusic(key) {
  const src = grown, k = SONGS.findIndex(s => s.k === key), t = $('template[data-player]', app); grown = null;
  if (k >= 0 && k !== song) { Deck.pause(); Deck.whole(); song = k; Deck.at = 0; Deck.touched = true; if (navigator.userActivation?.hasBeenActive) Deck.play(); news(); }
  if (pane?.music) return;
  const swap = !!pane, d = room('Music'); d.insertAdjacentHTML('beforeend', '<div class="scroll player" tabindex="-1"></div>'); $('.scroll', d).append(t.content.cloneNode(true));
  const side = raise(d, swap), a = enliven(d), b = scoped(() => { music($('.music', d)); on(window, 'song', () => { if (!peeking) history.replaceState(null, '', (bundled ? '#/music/' : '#music/') + SONGS[song].k); }); });
  pane = { slug: 'music', music: true, d, rail: side, from: swap ? pane.from : src?.closest('.wall') ? $('.hit', src) : null, title: swap ? pane.title : document.title, stop() { a(); b(); } };
  reading(); side.mark(); document.title = 'Music, Liam Hinzman'; $('.scroll', d).focus({ preventScroll: true });
  // Click a small player to grow it, click any empty part of the big one to shrink it. What you can press or drag keeps its own clicks.
  const s = $('.scroll', d), born = performance.now(); let x = 0, y = 0; $('.shrink', s).onclick = leavePane;
  s.addEventListener('pointerdown', e => { x = e.clientX; y = e.clientY; }, true);
  s.onclick = e => { if (performance.now() - born < 450 || Math.hypot(e.clientX - x, e.clientY - y) > 5 || e.target.closest('button,.line,.stems,.roll,.dots,.orb .on')) return; leavePane(); };
  if (src) morph(src, d); else if (!still) $('.scroll', d).animate([{ opacity: 0 }, { opacity: 1 }], 180);
  src && !swap && !still ? setTimeout(() => dispatchEvent(new Event('opened')), 330) : dispatchEvent(new Event('opened')); news();
}
/* ---------- a project: the centred pane over a dimmed wall. Opens on the picture that was clicked. ---------- */
const BACK = '<svg viewBox="0 0 13 7" aria-hidden="true"><path d="M4 .5l-3 3 3 3M1 3.500h12" fill="none" stroke="currentColor"/></svg><b>Back</b>';
function openArt(id, from) {
  Deck.pause();
  const all = $$('template[data-art]', app), i = all.findIndex(t => t.dataset.art === id), t = all[i]; if (!t) return;
  const swap = !!pane, d = swap ? pane.d : document.createElement('dialog'), side = k => all[(i + k + all.length) % all.length], link = (t, w) => `<a href="${bundled ? '#/art/' : '#art/'}${t.dataset.art}"><i>${w}</i>${t.dataset.title}</a>`;
  if (swap) pane.stop(); else { d.className = 'artpane'; document.body.append(d); }
  d.setAttribute('aria-label', t.dataset.title);
  d.innerHTML = `<div class="scroll" tabindex="-1"><button class="out">${BACK}</button><nav>${link(side(-1), 'Previous')}${link(side(1), 'Next')}</nav></div>`;
  $('.out', d).after(t.content.cloneNode(true));
  // Lead with the picture that was clicked, and don't show it twice.
  const w = from?.dataset.open && WALL[from.dataset.open], hero = $('.hero', d), lead = w ? w.img || w.vid : from?.dataset.k, same = lead && $$(`[data-k="${lead}"]`, d).find(f => !hero.contains(f) && !f.closest('.film'));
  if (same) { const old = hero.firstElementChild, a = document.createComment(''); old.before(a); same.replaceWith(old); a.replaceWith(same); }
  if (!swap) {
    d.showModal(); hold(true);
    const b = from?.getBoundingClientRect(), r = d.getBoundingClientRect();
    if (b && !still) { const c = (v, m) => Math.max(0, Math.min(v, m)), y = c(b.top - r.top, r.height - 20), x = c(b.left - r.left, r.width - 20); d.animate([{ clipPath: `inset(${y}px ${c(r.right - b.right, r.width - x - 20)}px ${c(r.bottom - b.bottom, r.height - y - 20)}px ${x}px)` }, { clipPath: 'inset(0)' }], { duration: 240, easing: 'cubic-bezier(.25,.7,.25,1)' }); }
    d.onclick = e => { if (e.target === d) leavePane(); }; d.oncancel = e => { e.preventDefault(); leavePane(); };
    d.onkeydown = e => { if (/^Arrow(Left|Right)$/.test(e.key)) { const a = $$('nav a', d)[e.key === 'ArrowRight' ? 1 : 0]; a.click(); } };
  }
  $('.out', d).onclick = leavePane;
  // Films stay a still until asked for.
  $$('.film', d).forEach(f => { const v = $('video', f), b = $('button', f); b.onclick = f.onclick = e => { e.stopPropagation(); if (v) { Deck.pause(); if (v.paused) { v.play(); f.classList.add('on'); } else { v.pause(); f.classList.remove('on'); } return; } if ($('iframe', f)) return; Deck.pause(); const q = document.createElement('iframe'); q.src = `https://player.vimeo.com/video/${f.dataset.film}?autoplay=1&dnt=1`; q.allow = 'autoplay; fullscreen'; q.title = d.getAttribute('aria-label'); $('figure', f).append(q); f.classList.add('on'); }; });
  pane = { slug: 'art/' + id, d, art: true, from: swap ? pane.from : from, title: swap ? pane.title : document.title, stop: enliven(d) };
  document.title = t.dataset.title + ', Liam Hinzman'; const s = $('.scroll', d); s.scrollTop = 0; s.focus({ preventScroll: true });
}
const nav = h => { history.pushState(null, '', bundled ? '#/' + h : location.pathname + location.search + (h && '#' + h)); dispatchEvent(new HashChangeEvent('hashchange')); };
function leavePane() { nav(''); }

// Everything that has to run on freshly inserted markup, page or pane.
function enliven(root) {
  hydrate(root);
  const ro = new ResizeObserver(setPoster); $$('.po', root).forEach(p => ro.observe(p)); document.fonts.ready.then(setPoster);
  $$('canvas[data-glyph]', root).forEach(c => glyph(c, c.dataset.src));
  const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting ? play(e.target) : e.target.pause()), { rootMargin: '100px' });
  $$('video[data-inview]', root).forEach(v => io.observe(v));
  return () => { io.disconnect(); ro.disconnect(); };
}

addEventListener('pagehide', () => Deck.pause());
function mount() {
  closePane(true); gone.forEach(f => f()); gone = [];
  unpeek(); Deck.pause(); Deck.whole(); if (song) { song = 0; Deck.at = 0; Deck.touched = false; }
  gutter(); gone.push(enliven(app));
  const walls = $$('.wall'); walls.forEach(w => { pack(w); const o = new ResizeObserver(() => pack(w)); o.observe(w.parentElement); gone.push(() => o.disconnect()); });
  cards(); previews(); leads(); shelf(); tapes(); viz($('.wall .viz', app)); viz($('.songcard', app), true); flips();
  const home = $('.home', app); if (!home) return;
  document.fonts.load('11px Martian').then(() => walls.forEach(flair));
  // Home has four addresses: the wall, and a post, the player or an art project open over it.
  let from = null;
  $$('[data-go]', app).forEach(b => b.onclick = () => { from = b; nav(b.dataset.go); });
  $$('a[href*="read/"]', app).forEach(a => a.addEventListener('click', () => { from = a; }));
  const sync = () => {
    if (!home.isConnected) return;
    const h = location.hash.replace(/^#\/?|\/$/g, ''), r = h.match(/^read\/([\w-]+)$/), g = h.match(/^art\/([\w-]+)$/);
    if (g) { if (pane && !pane.art) closePane(); if (pane?.slug !== h) openArt(g[1], from); from = null; return; }
    if (r) { if (pane?.art) closePane(); if (pane?.slug !== r[1]) openPane(r[1], from); from = null; return; }
    const m = h.match(/^music(?:\/([\w-]+))?$/); if (m) { if (pane?.art) closePane(); return openMusic(m[1]); }
    if (h === '' || h === 'wall') closePane();
  };
  on(window, 'hashchange', sync); on(window, 'popstate', sync);
  sync();
}

if (bundled) {
  const go = () => {
    const k = location.hash.replace(/^#\//, ''), home = k === '' || k === 'wall/' || /^(read\/|art\/|music)/.test(k);
    if (home && $('.home', app)) return;                       // the page handles its own three addresses
    const t = $(`template[data-page="${home ? '' : CSS.escape(k)}"]`) || $('template[data-page=""]');
    app.replaceChildren(t.content.cloneNode(true)); document.title = t.dataset.title; mount(); scrollTo(0, 0); app.scrollTop = 0; app.focus({ preventScroll: true });
  };
  addEventListener('hashchange', go); addEventListener('popstate', go); go();
} else mount();
