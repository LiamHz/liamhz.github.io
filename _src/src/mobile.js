/* The phone design: a feed for Home, with Writing, Videos and Music along the bottom.
   Runs on the same content, drawings and player as the desktop site. */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const bundled = !!window.ASSETS, base = bundled ? '' : document.body.dataset.base, asset = f => bundled ? ASSETS[f] : base + f, still = matchMedia('(prefers-reduced-motion: reduce)').matches, narrow = { matches: true };
const play = v => { if (!still) v.play().catch(() => {}); };
let gone = []; const on = (t, e, f, o) => { t.addEventListener(e, f, o); gone.push(() => t.removeEventListener(e, f, o)); };
const scoped = fn => { const keep = gone; gone = []; fn(); const mine = gone; gone = keep; return () => mine.forEach(f => f()); };
const hydrate = root => { if (bundled) for (const a of ['src', 'poster', 'data-src', 'data-flip']) $$(`[data-a-${a}]`, root).forEach(e => e.setAttribute(a, ASSETS[e.getAttribute('data-a-' + a)])); };
// The desktop page is the content. In a draft it is a template; on the site it is the page itself, lifted out before this one is built.
const src = bundled ? $('template[data-page=""]').content : (f => { f.append(...$('#app').childNodes); return f; })(document.createDocumentFragment()), el = (cls, html = '', tag = 'div') => { const e = document.createElement(tag); e.className = cls; e.innerHTML = html; return e; };
const RED = '#f5310b', INK = '#0c0c0c', app = document.body;
const ctx2 = cv => { const d = Math.min(2, devicePixelRatio || 1), w = cv.clientWidth, h = cv.clientHeight; if (cv.width !== (w * d | 0)) cv.width = w * d; if (cv.height !== (h * d | 0)) cv.height = h * d; const c = cv.getContext('2d'); c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, w, h); return [c, w, h]; };

/* ---------- one player for everything ---------- */
let song = 0, peeking = null, pane = null;
const toggleTape = () => Deck.paused ? Deck.play() : Deck.pause();
const news = () => dispatchEvent(new Event('song'));
const pick = k => { if (k === song) return toggleTape(); Deck.pause(); Deck.whole(); song = k; Deck.at = 0; Deck.touched = true; news(); Deck.play(); };
Deck.addEventListener('ended', () => pick((song + 1) % SONGS.length));
Deck.addEventListener('play', () => hush());
// Any song can be drawn at any time: the drawings read `song`, so it is swapped for the length of one frame.
const as = (k, t, f) => { const s = song, g = Deck.ghost, own = k === s && Deck.touched; if (!own) { song = k; Deck.ghost = 1; } try { f(own ? Deck.currentTime : t ?? SONGS[k].cue); } finally { song = s; Deck.ghost = g; } };

/* ---------- content, read off the desktop page so nothing is written twice ---------- */
const posts = $$('template[data-post]', src).map(t => { const r = $(`.rail [data-lead="${t.dataset.post}"]`, src), P = $$('.prose > p', t.content).map(p => p.textContent.trim()).filter(s => s.length > 1); return { kind: 'post', id: t.dataset.post, t, title: t.dataset.title, by: $('.credit', t.content)?.textContent.match(/By ([^.]+)\./)?.[1] || $('.credit', t.content)?.textContent || '', pics: r.dataset.pics.split(','), open: P.join(' ').slice(0, 620), paras: P }; });
const films = $$('.stage .tweet', src).map(t => { const id = t.id.slice(3), r = $(`[data-tweet="${id}"]`, src); return { kind: 'film', id, title: ($('.t', r) || r).textContent, views: $('.n', r).textContent, url: t.href, text: $('.t', t).textContent, date: $('.d', t).textContent.split('·')[0].trim(), len: $('.v span', t).textContent }; });
const songs = SONGS.map((s, k) => ({ kind: 'song', id: s.k, k, title: s.title, by: s.by }));
const arts = $$('template[data-art]', src).map(t => ({ kind: 'art', id: t.dataset.art, t, title: t.dataset.title, by: $('header p', t.content).firstChild.textContent }));
const tile = n => { const w = WALL.find(w => (w.img || w.vid) === n), i = WALL.indexOf(w); return { w, i, r: w.r[0] / w.r[1], html: w.flip ? `<canvas data-flip="media/wall/${w.flip}.webp"></canvas>` : w.vid ? `<video poster="${asset(`media/wall/${n}.jpg`)}" data-v="media/wall/${n}.mp4" muted loop playsinline preload="none"></video>` : `<img src="${asset(`media/wall/${n}.webp`)}" alt="${w.title}">` }; };
const group = name => { const g = $$('.wall .tile.k:not(.viz)', src).find(g => $('.kt', g)?.textContent === name).cloneNode(true); g.removeAttribute('style'); g.className = 'grp'; hydrate(g); $$('[loading]', g).forEach(i => i.removeAttribute('loading')); return g; };
const TILES = { 'spider-verse': ['mielgo', 'sv-3', 'sv-1', 'sv-2'], rise: ['rise', 'rise-2', 'rise-3'], 'one-more': ['onemore'], 'last-shot': ['ls-2', 'ls-1', 'ls-3'], ego: ['ego-3', 'ego-1'], 'pick-your-poison': ['pyp-2'], 'rat-chase': ['l-rat'], 'boarding-dialogue': ['l-dialogue'], figures: ['l-runner'], expressions: ['l-faker'], 'sheridan-portfolio': ['l-forest'], '3d': ['l-vi'], 'series-d': ['x-earth', 'x-garbage'], snapshot: ['x-sphere'] };
const get = (L, id) => L.find(x => x.id === id);
const I = {
  Home: '<path d="M3.500 3.500h8v11h-8zM14.500 3.500h6v6h-6zM14.500 12.500h6v8h-6zM3.500 17.500h8v3h-8z"/>',
  Writing: '<path d="M3.500 5h17M3.500 9.700h17M3.500 14.300h17M3.500 19h9"/>',
  Videos: '<path d="M3.500 4.500h17v15h-17z"/><path class="f" d="M10 8.700l5.500 3.300-5.500 3.300z"/>',
  Music: '<path d="M4 10v4M8 6v12M12 3.500v17M16 8v8M20 10.500v3"/>',
};
const svg = p => `<svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`, BACK = '<svg viewBox="0 0 13 7" aria-hidden="true"><path d="M4 .5l-3 3 3 3M1 3.500h12" fill="none" stroke="currentColor"/></svg><b>Back</b>';
const SND = svg('<path class="s" d="M3 9v6h4l5 4.500v-15L7 9z"/><path class="w" d="M15.500 8.500a5 5 0 0 1 0 7M18 6a8.500 8.500 0 0 1 0 12"/><path class="o" d="M16 9.500l5 5M21 9.500l-5 5"/>');
const PP = '<svg viewBox="0 0 8 8" aria-hidden="true"><path class="a" d="M1 0l6.500 4L1 8z"/><path class="b" d="M1 0h2v8H1zM5 0h2v8H5z"/></svg>';

/* ---------- video: plays silently while it is on screen; one tap on the speaker gives it sound, and the next ones keep it ---------- */
let loud = false; const hush = () => { loud = false; $$('.vid video').forEach(v => v.muted = true); $$('.vid').forEach(b => b.classList.add('quiet')); };
const vid = f => `<div class="vid quiet"><video poster="${asset(`media/launch/${f.id}.jpg`)}" data-v="media/launch/${f.id}.mp4" muted loop playsinline preload="none"></video><button class="snd" aria-label="Sound">${SND}</button></div>`;
const start = v => { if (!v.src) v.src = asset(v.dataset.v); const b = v.closest('.vid'); v.muted = !(b && loud); b?.classList.toggle('quiet', v.muted); v.play().catch(() => { v.muted = true; b?.classList.add('quiet'); play(v); }); };
document.addEventListener('click', e => { const b = e.target.closest('.snd'); if (!b) return; e.stopPropagation(); const v = $('video', b.parentElement); if (!v.muted) return hush(); $$('.vid video').forEach(o => { if (o !== v) o.muted = true; }); Deck.pause(); loud = true; v.muted = false; b.parentElement.classList.remove('quiet'); start(v); }, true);

/* ---------- the small visualizer, for any song. Only draws, and only holds a 3D canvas, while it is on screen ---------- */
const VZ = ['pic', 'stems', 'orb', 'vector', 'spectrum', 'roll'];
function viz(k, cls = '') {
  const S = SONGS[k], e = el('vz ' + cls, `<button class="kt" aria-label="Play ${S.title}">${PP}<span>${S.title}</span> <i>${S.by}</i></button>${VZ.map(v => `<div class="z-${v}">${v === 'stems' ? `<div class="sy">${$$('.wall .mutes svg', src).map(s => s.outerHTML).join('')}</div>` : ''}<canvas data-v="${v}"></canvas></div>`).join('')}`);
  let seen = false, raf = 0, turn = null, t0 = 0; e.ghost = false;
  const draw = () => as(k, e.ghost ? (S.cue + (performance.now() - t0) / 1e3) % S.dur : null, t => { for (const c of $$('canvas', e)) { if (c.clientWidth < 5) continue; if (c.dataset.v === 'orb') { turn?.(S, t); continue; } const [x, w, h] = ctx2(c); gear[c.dataset.v](x, w, h, S, t); } });
  const live = () => seen && (k === song && !Deck.paused || e.ghost && !still), loop = () => { raf = 0; if (!e.isConnected) return; draw(); if (live()) raf = requestAnimationFrame(loop); }, kick = () => { if (seen) raf ||= requestAnimationFrame(loop); };
  const state = () => { e.classList.toggle('playing', k === song && !Deck.paused); kick(); };
  e.run = v => { e.ghost = v; t0 = performance.now(); kick(); };
  for (const q of ['play', 'pause', 'seeked']) Deck.addEventListener(q, state); addEventListener('song', kick);
  new IntersectionObserver(q => { seen = q[0].isIntersecting; if (seen && !turn) { const o = $('[data-v=orb]', e), n = document.createElement('canvas'); n.dataset.v = 'orb'; o.replaceWith(n); turn = orb(n); n.onpointerdown = n.onpointermove = null; n.redraw = kick; } else if (!seen && turn) { turn.free(); turn = null; } kick(); }, { rootMargin: '60px' }).observe(e);
  $('.kt', e).onclick = q => { q.stopPropagation(); pick(k); }; document.fonts.load('400 11px Martian').then(kick); state(); return e;
}

/* ---------- a phone ---------- */
function Phone(root, solo, first = 'Home') {
  root.className = 'ph';
  root.innerHTML = `<div class="views"><div class="view home"></div><div class="view writing"></div><div class="view videos"></div><div class="view music-v"></div></div><button class="mp" hidden><img alt=""><span></span><i class="pp" role="button" aria-label="Play or pause">${PP}</i><i class="xx" role="button" aria-label="Stop and close"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></i><u></u></button><nav class="tabs">${Object.keys(I).map(n => `<button data-t="${n}">${svg(I[n])}<span>${n}</span></button>`).join('')}</nav>`;
  const views = $('.views', root), V = { Home: $('.home', root), Writing: $('.writing', root), Videos: $('.videos', root), Music: $('.music-v', root) }, mini = $('.mp', root); let tab = 'Home', sheets = [], stopMusic = null, before = 'Home';
  // Videos: whichever is mostly on screen plays. A tab or page that is covered still counts as on screen to the browser, so only the one in front may play.
  const settle = () => { const front = document.hidden ? null : tab !== 'Music' && sheets.at(-1) || V[tab]; $$('video', root).forEach(v => { if (!front?.contains(v)) return v.pause(); if (!v.paused || v.closest('.film')) return; if (v.dataset.v) v._in && start(v); else play(v); }); $$('video[data-v]', root).forEach(v => { if (!v._in) v.pause(); }); $$('.film.on', root).forEach(f => { if ($('video', f)?.paused) f.classList.remove('on'); }); };
  document.addEventListener('visibilitychange', settle);
  const io = new IntersectionObserver(es => { es.forEach(e => e.target._in = e.isIntersecting && e.intersectionRatio > .55); settle(); }, { threshold: [0, .56] }), watch = r => { $$('video[data-v]', r).forEach(v => io.observe(v)); flips(r); $$('canvas[data-glyph]', r).forEach(c => glyph(c, c.dataset.src)); };
  const lit = n => { $$('.tabs button', root).forEach(b => b.setAttribute('aria-current', b.dataset.t === n)); };
  const bar = () => { const S = SONGS[song], up = Deck.touched && tab !== 'Music'; mini.hidden = !up; root.classList.toggle('has-mini', up); if (!up) return; $('img', mini).src = asset(`media/music/${S.k}-cover.webp`); $('span', mini).innerHTML = `${S.title} <i>${S.by}</i>`; mini.style.setProperty('--a', S.a); mini.classList.toggle('playing', !Deck.paused); tick(); };
  let raf = 0; const tick = () => { raf = 0; $('u', mini).style.width = Deck.currentTime / SONGS[song].dur * 100 + '%'; if (!Deck.paused && !mini.hidden) raf ||= requestAnimationFrame(tick); };
  for (const e of ['play', 'pause', 'seeked']) Deck.addEventListener(e, bar); addEventListener('song', bar);
  $('.pp', mini).onclick = e => { e.stopPropagation(); toggleTape(); }; mini.onclick = () => go('Music');
  const drop = () => { const end = () => { Deck.pause(); Deck.whole(); Deck.at = 0; Deck.touched = false; bar(); news(); }; if (still) return end(); const m = mini.style.transform || 'none'; mini.style.transform = ''; mini.animate([{ transform: m, opacity: 1 }, { transform: 'translateY(100%)', opacity: 0 }], { duration: 170, easing: 'ease-in' }).onfinish = end; };
  $('.xx', mini).onclick = e => { e.stopPropagation(); drop(); };
  { let y = null, d = 0; mini.addEventListener('touchstart', e => { y = e.touches[0].clientY; d = 0; }, { passive: true }); mini.addEventListener('touchmove', e => { d = Math.max(0, e.touches[0].clientY - y); if (d > 6) mini.style.transform = `translateY(${d}px)`; }, { passive: true }); mini.addEventListener('touchend', e => { if (d > 22) { e.preventDefault(); drop(); } else mini.style.transform = ''; }); }

  /* the pages that open over a tab */
  const away = (all, quick) => { const L = all ? sheets.splice(0) : sheets.splice(-1); settle(); L.forEach(s => { const end = () => s.remove(); $$('video', s).forEach(v => v.pause()); if (still || quick) return end(); s.inert = true; const a = s.from?.isConnected ? s.from.getBoundingClientRect() : null, q = s.getBoundingClientRect(), k = q.width / s.offsetWidth; a && a.height && a.bottom > q.top && a.top < q.bottom ? s.animate([{ clipPath: 'inset(0)', opacity: 1 }, { opacity: 1, offset: .7 }, { clipPath: inset(a, q, k), opacity: 0 }], { duration: 260, easing: 'cubic-bezier(.3,.7,.2,1)', fill: 'forwards' }).onfinish = end : s.animate([{ transform: 'none' }, { transform: 'translateX(100%)' }], { duration: 220, easing: 'cubic-bezier(.4,0,.7,1)', fill: 'forwards' }).onfinish = end; }); };
  const inset = (a, q, k) => `inset(${[a.top - q.top, q.right - a.right, q.bottom - a.bottom, a.left - q.left].map(v => Math.max(0, v) / k + 'px').join(' ')})`;
  // On the site every post, project and song has an address, the same one as on desktop.
  const here = () => location.pathname + location.search, note = (s, h, swap) => { if (solo) try { history[swap ? 'replaceState' : 'pushState'](s, '', bundled ? undefined : here() + (h ? '#' + h : '')); } catch {} };
  const back = () => solo && history.state?.sheet ? history.back() : away();
  function sheet(html, from, h, swap) {
    const s = el('sheet-m', `<div class="sc"><div class="bk-row"><button class="bk-b">${BACK}</button></div>${html}</div>`); s.from = from; views.append(s); sheets.push(s); settle(); $('.bk-b', s).onclick = back;
    note({ sheet: sheets.length }, h, swap);
    if (!still) { const a = from?.getBoundingClientRect(), q = s.getBoundingClientRect(), k = q.width / s.offsetWidth; a?.height ? s.animate([{ clipPath: inset(a, q, k) }, { clipPath: 'inset(0)' }], { duration: 300, easing: 'cubic-bezier(.25,.7,.25,1)' }) : s.animate([{ opacity: 0 }, { opacity: 1 }], 160); }
    // Swipe right from anywhere to go back.
    let x = null, y, dx = 0; s.addEventListener('touchstart', e => { x = e.target.closest('.orb,pre') ? null : e.touches[0].clientX; y = e.touches[0].clientY; dx = 0; }, { passive: true });
    s.addEventListener('touchmove', e => { if (x === null) return; const X = e.touches[0].clientX - x, Y = Math.abs(e.touches[0].clientY - y); if (!dx && Y > 10) { x = null; return; } if (dx || X > 14 && X > Y * 1.6) { dx = Math.max(1, X); s.style.transform = `translateX(${dx}px)`; } }, { passive: true });
    s.addEventListener('touchend', () => { if (dx > 90) { s.from = null; const m = s.style.transform; s.style.transform = ''; s.animate([{ transform: m }, { transform: m }], 1); back(); } else if (dx) { s.style.transform = ''; s.animate([{ transform: `translateX(${dx}px)` }, { transform: 'none' }], 160); } dx = 0; });
    return s;
  }
  const next = (L, x) => L[(L.indexOf(x) + 1) % L.length];
  const open = (x, from, swap) => {
    if (x.kind === 'song') { if (x.k !== song || Deck.paused) pick(x.k); return go('Music'); }
    if (x.kind === 'post') { const n = next(posts, x), s = sheet(`<div class="cover"><img src="${asset(x.pics[0])}" alt=""></div><div class="body"></div><button class="nx"><i>Next</i>${n.title}</button>`, from, 'read/' + x.id, swap); $('.body', s).append(x.t.content.cloneNode(true)); hydrate(s); $$('video', s).forEach(v => { v.preload = 'metadata'; v.muted = true; play(v); }); $('.nx', s).onclick = () => { away(false, true); open(n, null, true); }; return; }
    if (x.kind === 'film') { const n = next(films, x), s = sheet(`${vid(x)}<div class="body"><h1>${x.title}</h1><p class="credit">${x.date}, ${x.views}</p>${STORY[x.id] ? `<div class="prose"><p>${STORY[x.id]}</p></div>` : ''}<h2 class="as">The post</h2><div class="prose say-t"></div><p class="prose"><a href="${x.url}" target="_blank" rel="noopener">Open the post on X</a></p></div><button class="nx"><i>Next</i>${n.title}</button>`, from, '', swap); $('.say-t', s).textContent = x.text; watch(s); $('.nx', s).onclick = () => { away(false, true); open(n, null, true); }; return; }
    if (x.kind === 'art') {
      const n = next(arts, x), s = sheet('<div class="body pj"></div><button class="nx"><i>Next</i>' + n.title + '</button>', from, 'art/' + x.id, swap); $('.pj', s).append(x.t.content.cloneNode(true)); hydrate(s); $$('video', s).forEach(v => { v.muted = !v.closest('.film'); if (!v.closest('.film')) play(v); });
      $$('.film', s).forEach(f => { const v = $('video', f); f.onclick = () => { Deck.pause(); if (v) { v.paused ? v.play() : v.pause(); f.classList.toggle('on', !v.paused); return; } if ($('iframe', f)) return; const q = document.createElement('iframe'); q.src = `https://player.vimeo.com/video/${f.dataset.film}?autoplay=1&dnt=1`; q.allow = 'autoplay; fullscreen'; $('figure', f).append(q); f.classList.add('on'); }; });
      $('.nx', s).onclick = () => { away(false, true); open(n, null, true); };
    }
  };
  const read = b => { const t = $(`template[data-read-id="${b.dataset.read}"]`, src), s = sheet('<div class="body rd"></div>', b); $('.rd', s).append(t.content.cloneNode(true)); hydrate(s); const w = b.dataset.t.replace(/\s+/g, ' ').slice(0, 50), li = $$('.rd>ol>li', s)[+b.dataset.at], p = $$('p', li).find(p => p.textContent.replace(/[\s⁠]+/g, m => m.includes('⁠') ? '' : ' ').includes(w)); p?.classList.add('passage'); if (+b.dataset.at) { const c = $('.sc', s), k = c.getBoundingClientRect().height / c.offsetHeight; c.scrollTop = ((p || li).getBoundingClientRect().top - c.getBoundingClientRect().top) / k - c.clientHeight * .26; } };
  // Everything on a page that opens something says what with data-o.
  root.addEventListener('click', e => {
    const a = e.target.closest('a[href*="#read/"],a[href*="#/read/"]'), r = e.target.closest('[data-read]'), g = e.target.closest('[data-go]'), o = e.target.closest('[data-o]'), q = e.target.closest('.grp [data-song]');
    if (a) { e.preventDefault(); return open(get(posts, a.getAttribute('href').split('/').pop()), a.closest('.bk') || null); }
    if (r) return read(r); if (q) return open(songs[+q.dataset.song], q);
    if (g) { const [w, id] = g.dataset.go.split('/'); return open(get(w === 'art' ? arts : posts, id), g); }
    if (o) { const [w, id] = o.dataset.o.split('/'); open(get({ post: posts, film: films, art: arts, song: songs }[w], id), o); }
  });

  /* tabs */
  const top = v => v.scrollTo({ top: 0, behavior: 'smooth' });
  function go(n) {
    if (n === tab) { if (sheets.length) { if (solo && history.state) note(null, '', true); return away(true); } return top(V[n]); }
    if (n !== 'Music' && !(tab === 'Music' && n === before)) away(true, true); show(n);
  }
  // The player opens over whatever you were doing, page and place kept, so Back can return to it.
  const under = () => { if (solo && history.state?.music) return history.back(); leave(); }, leave = () => { if (tab === 'Music') show(before); };
  function show(n) {
    if (n === 'Music' && tab !== n) { before = tab; note({ music: 1 }, 'music/' + SONGS[song].k); } else if (n !== tab && solo && history.state) note(null, '', true);
    if (n !== tab) hush(); tab = n; for (const k in V) V[k].classList.toggle('on', k === n); root.classList.toggle('in-music', n === 'Music'); lit(n);
    if (n === 'Music') { stopMusic ||= scoped(() => { V.Music.replaceChildren($('template[data-player]', src).content.cloneNode(true)); hydrate(V.Music); $('.shrink', V.Music).remove(); { const r = el('bk-row', `<button class="bk-b">${BACK}</button>`); V.Music.prepend(r); $('button', r).onclick = under; } $('header', V.Music).append($('.decks', V.Music)); music($('.music', V.Music)); }); news(); } else if (stopMusic) { stopMusic(); stopMusic = null; V.Music.replaceChildren(); }
    settle(); bar();
  }
  $$('.tabs button', root).forEach(b => b.onclick = () => go(b.dataset.t));
  if (solo) addEventListener('popstate', () => tab === 'Music' ? leave() : sheets.length && away());

  /* Writing and Videos, as pages */
  V.Writing.innerHTML = `<h1 class="ttl">Writing</h1>${posts.map(p => `<button class="wr" data-o="post/${p.id}"><b>${p.title}</b><span>${p.open.slice(0, 150)}</span><img src="${asset(p.pics[0])}" alt=""></button>`).join('')}`;
  V.Videos.innerHTML = `<h1 class="ttl">Launch videos I made for Exa</h1>${films.map(filmCard).join('')}`;
  Feed(V.Home, watch);
  watch(V.Videos); show(first);
  if (solo && !bundled) {   // arriving on a link to something: it opens over the feed, so Back has somewhere to go
    const [w, id] = location.hash.replace(/^#\/?|\/$/g, '').split('/'), x = { read: posts, art: arts }[w]?.find(p => p.id === id); if (w) note(null, '', true);
    if (x) open(x); else if (w === 'music') { const k = SONGS.findIndex(s => s.k === id); if (k > 0) { song = k; news(); } go('Music'); }
  }
}
const filmCard = f => `<article class="fc" data-o="film/${f.id}">${vid(f)}<div class="ln big"><b>${f.title}</b><i>${f.views}</i></div>${STORY[f.id] ? `<p>${STORY[f.id]}</p>` : ''}</article>`;
const bio = () => { const b = $('.rail .bio', src).cloneNode(true); hydrate(b); $$('video', b).forEach(v => { v.muted = true; play(v); }); return b; };
function flips(root) {
  for (const cv of $$('canvas[data-flip]', root)) { const im = new Image(); let i = 0; const f = () => { if (!im.naturalWidth || !cv.clientWidth) return; const [c, w, h] = ctx2(cv), a = im.naturalWidth / 4, b = im.naturalHeight / 3, k = Math.max(w / a, h / b); c.drawImage(im, i % 4 * a, (i / 4 | 0) * b, a, b, (w - a * k) / 2, (h - b * k) / 2, a * k, b * k); }; im.onload = f; im.src = asset(cv.dataset.flip); const t = setInterval(() => { if (!cv.isConnected) return clearInterval(t); if (!still) i = (i + 1) % 12; f(); }, 650); }
}

/* ---------- Home: a feed. One column, each thing in its own shape; related pictures swipe sideways ---------- */
function Feed(v, watch) {
  const post = id => { const p = get(posts, id); return `<article class="fp" data-o="post/${id}"><img src="${asset(p.pics[0])}" alt=""><h2>${p.title}</h2><p>${p.open}</p></article>`; };
  const text = id => { const p = get(posts, id); return `<article class="fp tx" data-o="post/${id}"><h2>${p.title}</h2><p>${p.open}</p></article>`; };
  const art = id => { const a = get(arts, id), T = TILES[id].map(tile), r = Math.min(...T.map(t => t.r)); return `<article class="fa" data-o="art/${id}"><div class="sw" style="--r:${Math.max(1.2, T[0].r)}">${T.map(t => `<div class="s">${t.html}</div>`).join('')}</div><div class="ln"><b>${a.title}</b>${T.length > 1 ? `<span class="tk">${T.map(() => '<s></s>').join('')}</span>` : ''}</div></article>`; };
  const pair = (...ids) => `<div class="pr">${ids.map(id => { const t = tile(TILES[id][0]); return `<div data-o="art/${id}" style="flex:${t.r}">${t.html}</div>`; }).join('')}</div>`;
  const G = n => `<div data-grp="${n}"></div>`, S = k => `<div class="fs" data-o="song/${SONGS[k].k}" data-viz="${k}"></div>`, film = id => filmCard(get(films, id)), GL = n => `<div class="gl"><canvas data-glyph="${n}"></canvas></div>`;
  v.innerHTML = `<header class="hd"><h1>Liam Hinzman</h1></header>` + [art('spider-verse'), post('how-to-recruit'), film('series-d'), S(0), art('rat-chase'), G('storyboards'), pair('one-more'), text('long-range-career-advice'), art('last-shot'), film('series-c'), G('leaving tech'), pair('boarding-dialogue', 'figures'), post('dramatic-scenes'), S(1), art('rise'), film('series-b'), G('learning to draw'), post('fight-scene'), pair('expressions', 'sheridan-portfolio'), G('making films'), film('flights'), art('ego'), S(2), text('progress-updates'), pair('3d', 'pick-your-poison'), G('quotes that shaped me'), film('decisions'), G('older posts'), S(3), film('snapshot'), G('small things')].join('') + `<footer class="ft"><a href="https://x.com/LiamHinzman" target="_blank" rel="noopener">X</a><a href="https://instagram.com/LiamHinzman" target="_blank" rel="noopener">Instagram</a><a href="https://www.goodreads.com/user/show/65412785-liam-hinzman" target="_blank" rel="noopener">Goodreads</a></footer>`;
  $('.hd', v).append(bio()); $$('[data-grp]', v).forEach(e => e.replaceWith(group(e.dataset.grp))); $$('[data-viz]', v).forEach(e => e.append(viz(+e.dataset.viz)));
  $$('.sw', v).forEach(s => { const T = $$('.tk s', s.parentElement), f = () => { const i = Math.round(s.scrollLeft / s.clientWidth) || 0; T.forEach((t, k) => t.className = k === i ? 'on' : ''); }; s.addEventListener('scroll', f, { passive: true }); f(); });
  watch(v);
}

/* ---------- the page it sits on: the whole screen on a phone; on a computer, a few phones, each on its own tab ---------- */
const host = $('#app'), small = bundled ? matchMedia('(max-width:760px)') : { matches: true };
function lay() { Deck.pause(); Deck.touched = false; document.documentElement.classList.toggle('solo', small.matches); host.replaceChildren(); if (small.matches) { host.append(el('')); return Phone(host.firstChild, true); }
  for (const n of ['Home', 'Videos', 'Music'].slice(0, Math.max(1, Math.min(3, (innerWidth - 40) / 420 | 0)))) { const e = el(''); host.append(e); Phone(e, false, n); } }
small.addEventListener?.('change', lay); lay(); document.documentElement.classList.add('ready');
