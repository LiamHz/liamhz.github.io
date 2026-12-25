// node _src/build.mjs -> writes the site into the folder above this one. No dependencies.
import fs from 'node:fs';
import path from 'node:path';
const root = import.meta.dirname, rd = f => fs.readFileSync(path.join(root, f), 'utf8'), js = f => JSON.parse(rd(f));
const wall = js('content/wall.json'), launches = js('content/launches.json'), shelf = js('content/shelf.json'), songs = js('content/music.json');
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const inline = s => esc(s).replace(/--/g, '-\u2060-').replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/\*(.+?)\*/g, '<em>$1</em>').replace(/\[(.+?)\]\((.+?)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');
const short = n => n >= 1e6 ? (Math.floor(n / 1e5) / 10) + 'M' : n >= 1e4 ? Math.floor(n / 1e3) + 'K' : n >= 1e3 ? (Math.floor(n / 100) / 10) + 'K' : '' + n;

const order = ['how-to-recruit', 'dramatic-scenes', 'long-range-career-advice', 'fight-scene', 'progress-updates', 'point-of-view', 'new-job', 'portfolio-projects', 'leaving-tech-to-pursue-art', 'vulkan-fundamentals', 'quotes-from-starting-point', 'art-home-school', 'quotes'];
const slugs = fs.readdirSync(path.join(root, 'content/writing')).map(f => f.replace(/\.md$/, ''));
const posts = [...order.filter(s => slugs.includes(s)), ...slugs.filter(s => !order.includes(s))].map(slug => {
  const [head, ...rest] = rd(`content/writing/${slug}.md`).split('\n---\n');
  return { slug, ...Object.fromEntries(head.split('\n').map(l => [l.slice(0, l.indexOf(':')), l.slice(l.indexOf(':') + 1).trim()])), body: rest.join('\n---\n') };
});
const frame = id => ['wall/ID.webp', 'wall/ID.jpg', 'launch/ID.jpg', 'art/ID.webp'].map(f => 'media/' + f.replace('ID', id)).find(f => fs.existsSync(path.join(root, f)));
const frames = s => s.split(',').map(frame).join(',');
const pic = id => launches.some(l => l.id === id) ? `media/launch/${id}.jpg` : `media/wall/${id}.webp`;

function md(src) {
  return src.trim().split(/\n\s*\n|\n(?=## )|(?<=\])\n/).map(b => {
    b = b.trim(); let m;
    if ((m = b.match(/^\[figure ([\w-]+)(?:\|(.+))?\]$/))) return `<figure><img src="${pic(m[1])}" alt="${esc(m[2] || '')}">${m[2] ? `<figcaption>${inline(m[2])}</figcaption>` : ''}</figure>`;
    if ((m = b.match(/^\[launch ([\w-]+)\]$/))) return `<figure><video src="media/launch/${m[1]}.mp4" poster="media/launch/${m[1]}.jpg" muted loop playsinline preload="metadata" data-inview></video></figure>`;
    if (b.startsWith('## ')) return `<h2>${inline(b.slice(3))}</h2>`;
    if (b === '---') return '<hr>';
    if (b.startsWith('> ')) return `<blockquote><p>${inline(b.replace(/^> ?/gm, ''))}</p></blockquote>`;
    if (/^1\. /.test(b)) return `<ol>${b.split('\n').map(l => `<li>${inline(l.replace(/^\d+\. /, ''))}</li>`).join('')}</ol>`;
    if (b.startsWith('- ')) return `<ul>${b.split('\n').map(l => `<li>${inline(l.slice(2))}</li>`).join('')}</ul>`;
    return `<p>${inline(b)}</p>`;
  }).join('\n');
}

const I = {
  reply: 'M1.751 10c0-4.42 3.584-8 8.005-8h4.366c4.49 0 8.129 3.64 8.129 8.13 0 2.96-1.607 5.68-4.196 7.11l-8.054 4.46v-3.69h-.067c-4.49.1-8.183-3.51-8.183-8.01zm8.005-6c-3.317 0-6.005 2.69-6.005 6 0 3.37 2.77 6.08 6.138 6.01l.351-.01h1.761v2.3l5.087-2.81c1.951-1.08 3.163-3.13 3.163-5.36 0-3.39-2.744-6.13-6.129-6.13H9.756z',
  repost: 'M4.5 3.88l4.432 4.14-1.364 1.46L5.5 7.55V16c0 1.1.896 2 2 2H13v2H7.5c-2.209 0-4-1.79-4-4V7.55L1.432 9.48.068 8.02 4.5 3.88zM16.5 6H11V4h5.5c2.209 0 4 1.79 4 4v8.45l2.068-1.93 1.364 1.46-4.432 4.14-4.432-4.14 1.364-1.46 2.068 1.93V8c0-1.1-.896-2-2-2z',
  like: 'M16.697 5.5c-1.222-.06-2.679.51-3.89 2.16l-.805 1.09-.806-1.09C9.984 6.01 8.526 5.44 7.304 5.5c-1.243.07-2.349.78-2.91 1.91-.552 1.12-.633 2.78.479 4.82 1.074 1.97 3.257 4.27 7.129 6.61 3.87-2.34 6.052-4.64 7.126-6.61 1.111-2.04 1.03-3.7.477-4.82-.561-1.13-1.666-1.84-2.908-1.91zm4.187 7.69c-1.351 2.48-4.001 5.12-8.379 7.67l-.503.3-.504-.3c-4.379-2.55-7.029-5.19-8.382-7.67-1.36-2.5-1.41-4.86-.514-6.67.887-1.79 2.647-2.91 4.601-3.01 1.651-.09 3.368.56 4.798 2.01 1.429-1.45 3.146-2.1 4.796-2.01 1.954.1 3.714 1.22 4.601 3.01.896 1.81.846 4.17-.514 6.67z',
  mark: 'M4 4.5C4 3.12 5.119 2 6.5 2h11C18.881 2 20 3.12 20 4.5v18.44l-8-5.71-8 5.71V4.5zM6.5 4c-.276 0-.5.22-.5.5v14.56l6-4.29 6 4.29V4.5c0-.28-.224-.5-.5-.5h-11z',
  share: 'M12 2.59l5.7 5.7-1.41 1.42L13 6.41V16h-2V6.41l-3.3 3.3-1.41-1.42L12 2.59zM21 15l-.02 3.51c0 1.38-1.12 2.49-2.5 2.49H5.5C4.11 21 3 19.88 3 18.5V15h2v3.5c0 .28.22.5.5.5h12.98c.28 0 .5-.22.5-.5L19 15h2z',
  x: 'M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z',
};
const ic = (k, l) => `<svg viewBox="0 0 24 24" ${l ? `role="img" aria-label="${l}"` : 'aria-hidden="true"'}><path d="${I[k]}"/></svg>`;
const bumps = Array.from({ length: 8 }, (_, i) => { const a = i / 8 * 6.2832; return `<circle cx="${(12 + 6.6 * Math.cos(a)).toFixed(2)}" cy="${(12 + 6.6 * Math.sin(a)).toFixed(2)}" r="3.7"/>`; }).join('');
const badge = `<svg viewBox="0 0 24 24" role="img" aria-label="Verified organization"><g fill="#e2b719">${bumps}<circle cx="12" cy="12" r="7.5"/></g><path d="M7.6 12.3l3 3 5.9-6.4" fill="none" stroke="#fff" stroke-width="2.1"/></svg>`;
const clock = s => `${s / 60 | 0}:${String(s % 60).padStart(2, '0')}`;
// X folds quotes into the repost count, so the preview does too. The split is in the title.
const tweet = l => `<a class="tweet" id="tw-${l.id}" href="${l.url}" target="_blank" rel="noopener" aria-label="Open the ${l.name} post on X">
<header><img src="media/launch/avatar.jpg" alt=""><div><b>Exa ${badge}</b><span>@ExaAILabs</span></div><span class="x">${ic('x')}</span></header>
<div class="t">${esc(l.text).replace(/@\w+/g, '<em>$&</em>')}</div>
<div class="v"><video src="media/launch/${l.id}.mp4" poster="media/launch/${l.id}.jpg" muted loop playsinline preload="none"></video><span>${clock(l.sec)}</span>${l.sound ? '<i class="snd" role="button" aria-label="Sound"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9v6h4l5 4.500v-15L7 9z"/><path class="w" d="M15.500 8.500a5 5 0 0 1 0 7M18 6a8.500 8.500 0 0 1 0 12"/><path class="o" d="M16 9.500l5 5M21 9.500l-5 5"/></svg></i>' : ''}</div>
<div class="d">${l.date} · <b>${short(l.views)}</b> Views</div>
<div class="m"><span>${ic('reply', 'Replies')}${short(l.replies)}</span><span title="${l.reposts} reposts, ${l.quotes} quotes">${ic('repost', 'Reposts and quotes')}${short(l.reposts + l.quotes)}</span><span>${ic('like', 'Likes')}${short(l.likes)}</span><span>${ic('mark', 'Bookmarks')}${short(l.bookmarks)}</span><span>${ic('share')}</span></div></a>`;

const rail = cur => `<div class="rail"><a class="name same" href="@/"><span class="t">Liam Hinzman</span><span class="s" aria-hidden="true">Liam</span></a>
<div class="bio mini"><p>I want to spend my life building cool things with my friends, and making films that give people the courage needed to ask out the cute girl they have a crush on and other similarly important life decisions.</p>
<p>I lead projects at <a href="https://exa.ai" target="_blank" rel="noopener">Exa</a>. On the side I make storyboards <span class="clip"><img src="media/wall/b-boards.webp" alt=""><i class="fl-boards"></i></span>, animatics <span class="clip"><video src="media/wall/l-dialogue.mp4" poster="media/wall/l-dialogue.jpg" muted loop playsinline data-inview></video><i class="fl-animatics"></i></span>, and music videos <span class="clip"><img src="media/wall/ls-1.webp" alt=""><i class="fl-videos"></i></span>.</p></div>
<div class="mini"><h2 class="same"><span class="t">Writing</span><span class="s" aria-hidden="true">Writing</span></h2><ul>
${posts.map(p => `<li><a class="row" href="${cur === '' ? `@/#read/${p.slug}` : `@/writing/${p.slug}/`}" data-lead="${p.slug}" data-pics="${frames(p.frames)}"${cur === p.slug ? ' aria-current="page"' : ''}>${p.title}</a></li>`).join('\n')}</ul>
<h2 class="same"><span class="t">Launch videos I made for Exa</span><span class="s" aria-hidden="true">Launch videos</span></h2><ul>
${launches.map(l => `<li><a class="row" href="${l.url}" target="_blank" rel="noopener" data-tweet="${l.id}">${l.name}<span class="n">${short(l.views)} views</span></a></li>`).join('\n')}</ul>
<h2 class="same"><a href="@/#music" data-player><span class="t">Music</span><span class="s" aria-hidden="true">Music</span></a></h2><ul>
${songs.map((s, k) => `<li><button class="row song" data-song="${k}" aria-label="Play ${s.title} in the visualizer">${s.title}<span class="n"><canvas class="tape" data-tape="wave" data-track="${k}"></canvas></span></button></li>`).join('\n')}
<li><a class="row" href="https://soundcloud.com/liamhz/paris-mixtape" target="_blank" rel="noopener">Paris Mixtape<span class="n">SoundCloud</span></a></li></ul>
<h2 class="same"><span class="t">Elsewhere</span><span class="s" aria-hidden="true">Elsewhere</span></h2><ul>
<li><a class="row" href="@/shelf/"${cur === 'shelf' ? ' aria-current="page"' : ''}>Shelf<span class="n">${shelf.length} things seen</span></a></li></ul>
<div class="links"><a href="https://x.com/LiamHinzman" target="_blank" rel="noopener">X</a><a href="https://instagram.com/LiamHinzman" target="_blank" rel="noopener">Instagram</a><a href="https://www.goodreads.com/user/show/65412785-liam-hinzman" target="_blank" rel="noopener">Goodreads</a></div></div></div>`;

const n = { all: wall.filter(w => w.img || w.vid).length, mine: wall.filter(w => w.mine).length };

/* Posters. Two layouts after @mazapunkis_'s Marathon sheets; every word and number on them comes from the post. */
const plain = p => p.body.replace(/^\[.*\]$/gm, '').replace(/^## /gm, '');
const facts = p => ({ no: posts.indexOf(p) + 1, words: plain(p).replace(/\*/g, '').split(/\s+/).filter(Boolean).length, heads: [...p.body.matchAll(/^## (.+)$/gm)].map(m => m[1].split(/:| - /)[0].replace(/\*/g, '')), figs: (p.body.match(/^\[(figure|launch)/gm) || []).length, first: p.body.trim().split(/\n\s*\n/).find(b => !/^[\[#>-]/.test(b)).replace(/\*/g, '') });
const poster = p => {
  const f = facts(p), no = String(f.no).padStart(3, '0'), art = p.art ? `<img class="art" src="media/poster/${p.art}.webp" alt="">` : '', grain = `<span class="grain"></span>`;
  if (p.look === 'sentinel') return `<div class="po sen ${p.field}" aria-hidden="true">${art}<u></u><u></u><u></u><u></u><span class="lab">[${p.by || p.kind}]</span><p class="say">“${esc(p.pull)}”</p><b class="word" data-tall>${p.word}</b><div class="spec"><strong>${p.title}</strong><dl><dt>Words</dt><dd>${f.words}</dd><dt>Figures</dt><dd>${f.figs}</dd><dt>Parts</dt><dd>${f.heads.map(esc).join('<br>')}</dd></dl></div><span class="num">${no}</span>${grain}</div>`;
  const cells = p.band.split(',').map(c => c.split('=')), warp = k => `<s style="--k:${k}"></s>`;
  return `<div class="po ass ${p.field}" aria-hidden="true">${art}<u></u><u></u><b class="head">${p.head.replaceAll('|', '<br>')}</b><b class="no">No.${no}</b><div class="parts">${f.heads.slice(0, 4).map(h => `<span>${esc(h)}</span>`).join('')}</div>
<span class="tag t1">[${f.words} words]</span><span class="tag t2">[${f.figs} figures]</span><div class="band">${warp(0)}${cells.map(([id], k) => `<img src="${frame(id)}" alt="">${warp(k + 1)}`).join('')}</div>${cells.map(([, n], k) => `<span class="under c${k}">${n}</span>`).join('')}${[0, 1, 2, 3].map(k => `<span class="plus x${k}">+</span><span class="plus lo x${k}">+</span>`).join('')}
<b class="pull">“${p.pull.replaceAll('|', '<br>')}”</b><p class="ex">${inline(f.first)}</p><span class="stamp">${p.kind}</span>${grain}</div>`;
};
const tile = (w, i) => {
  const cap = `<span class="cap">${esc(w.title)}${w.by ? ` <i>${esc(w.by)}${w.mine || w.score ? '' : ', study'}</i>` : ''}</span>`, at = `data-i="${i}" data-r="${w.r[0] / w.r[1]}" data-span="${w.span || 1}" data-mine="${w.mine ? 1 : 0}" data-h="${w.hue}"`;
  if (w.post) {
    const p = posts.find(p => p.slug === w.post);
    return `<a class="tile q" ${at} href="@/#read/${p.slug}" aria-label="${esc(p.title)}">${poster(p)}</a>`;
  }
  if (w.flip) return `<button class="tile m flip" ${at} data-open="${i}" data-go="${w.go}"><canvas data-flip="media/wall/${w.flip}.webp" role="img" aria-label="${esc(w.title)}"></canvas><span class="ticks">${'<s></s>'.repeat(12)}</span>${cap}</button>`;
  if (w.glyph) return `<div class="tile g" ${at}><canvas data-glyph="${w.glyph}"${w.src ? ` data-src="media/wall/${w.src}.webp"` : ''} aria-hidden="true"></canvas></div>`;
  return `<button class="tile m" ${at} data-open="${i}" data-go="${w.go}">${w.vid ? `<video src="media/wall/${w.vid}.mp4" poster="media/wall/${w.vid}.jpg" muted loop playsinline preload="metadata" data-inview></video>` : `<img src="media/wall/${w.img}.webp" alt="${esc(w.title)}" loading="lazy">`}${cap}</button>`;
};
for (const w of wall) if (w.img || w.vid) { const a = JSON.parse(rd('content/art.json')).find(a => a.tiles.includes(w.img || w.vid)); w.go = a ? 'art/' + a.id : w.img === 'j-milk' ? 'read/dramatic-scenes' : ''; if (!w.go) throw Error('no project for ' + w.title); }
/* What a title shows on hover is the post itself, over its picture. The ramp maps the picture's greys to the poster's inks. */
const ramps = { recruit: ['.05 .2 .96', '.05 .05 .19', '.05 .04 .04'], heat: ['.93 .96 .82 .98', '.24 .36 .88 .98', '.2 .2 .42 .97'], career: ['.03 .06 .5 .98 1', '.03 .03 .08 .2 .55', '.03 .03 .04 .05 .4'], fight: ['.04 .96 1', '.04 .19 .86', '.04 .04 .8'], update: ['.96 .97 1', '.19 .5 1', '.04 .4 1'], ink: ['.02 .95', '.02 .95', '.02 .95'] };
const leads = `<svg class="ramps" aria-hidden="true">${Object.entries(ramps).map(([k, t]) => `<filter id="r-${k}" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values=".3 .59 .11 0 0 .3 .59 .11 0 0 .3 .59 .11 0 0 0 0 0 1 0"/><feComponentTransfer>${['R', 'G', 'B'].map((c, i) => `<feFunc${c} type="table" tableValues="${t[i]}"/>`).join('')}</feComponentTransfer></filter>`).join('')}</svg><div class="lead" hidden><div class="shot"></div><span class="grain"></span><a class="sheet" tabindex="-1"></a></div>`;
const stage = () => `${leads}<div class="stage" aria-live="off">${launches.map(tweet).join('\n')}<div class="frames"></div>${ipod(' songcard')}</div>`;
// One or two words for each row of the compact column. A title with none keeps its own.
const short_ = JSON.parse(rd('content/short.json'));
const shell = (cur, main, cls = '') => `<div class="shell ${cls}">${rail(cur).replace(/(<(?:a|button) class="row[^"]*"[^>]*>)([^<]+)</g, (_, a, t) => { const s = short_[t] || t; if (s === t && t.split(' ').length > 3) console.warn('no short label:', t); return `${t.startsWith(s) ? a.replace('class="row', 'class="row same') : a}<span class="t">${t}</span><span class="s" aria-hidden="true">${s}</span><`; })}<main>${main}</main></div>${stage()}`;

const article = p => {
  const credit = p.own ? p.date || '' : p.by ? `By ${esc(p.by)}. A placeholder: the opening of his post, not Liam's writing.` : '', more = p.url ? `<p class="more"><a href="${p.url}" target="_blank" rel="noopener">Read the rest at ${esc(p.site)}</a></p>` : '';
  return `<article class="post"><h1>${p.title}</h1>${credit && `<p class="credit">${credit}</p>`}<div class="prose${p.own ? ' own' : ''}">${p.own ? p.body : md(p.body)}${more}</div></article>`;
};
const panes = posts.map(p => `<template data-post="${p.slug}" data-title="${esc(p.title)}">${article(p)}</template>`).join('\n');
/* Art projects: a wall piece opens the whole project, pictures and words by turns. content/art.json holds them; every quote is the credited person's own. */
const arts = JSON.parse(rd('content/art.json')), ratio = JSON.parse(rd('content/art-sizes.json'));
for (const w of wall) if (w.img || w.vid) ratio['w:' + (w.img || w.vid)] = w.r[0] / w.r[1];
const media = k => {
  const [, at, n] = k.match(/^(?:([wv]):)?(.+)$/), r = ratio[k] || ratio[n]; if (!r) throw Error('no picture ' + k);
  const v = f => `<video src="${f}.mp4" poster="${f}.jpg" muted loop playsinline preload="none" data-inview></video>`, w = at === 'w' && wall.find(w => (w.img || w.vid) === n);
  return `<figure data-k="${n}" style="--r:${r}">${at === 'v' ? v('media/art/' + n) : w ? w.vid ? v('media/wall/' + n) : `<img src="media/wall/${n}.webp" alt="" loading="lazy">` : `<img src="media/art/${n}.webp" alt="" loading="lazy">`}</figure>`;
};
const words = b => `<div class="words${b.big ? ' big' : ''}">${(b.script || []).map(([who, s]) => `<p class="say"><i>${esc(who)}</i>${esc(s)}</p>`).join('')}${(b.t || []).map(p => `<p>${esc(p)}</p>`).join('')}${b.list ? `<ol>${b.list.map(l => `<li>${esc(l)}</li>`).join('')}</ol>` : ''}${b.cite ? `<cite>${esc(b.cite)}</cite>` : ''}</div>`;
const block = b => b.film ? `<div class="film" data-film="${b.film}" style="--r:${ratio[b.poster]}">${media(b.poster)}<button>${esc(b.label)}</button></div>`
  : b.launch ? (l => `<div class="film launch"><figure style="--r:1.7778"><video src="media/launch/${l.id}.mp4" poster="media/launch/${l.id}.jpg" playsinline preload="none" loop></video></figure><button>${`Play with sound, ${clock(l.sec)}`}</button></div>${words({ t: l.text.split('\n\n'), cite: `Posted ${l.date}` })}`)(launches.find(l => l.id === b.launch))
  : b.img ? `<div class="pair${b.flip ? ' flip' : ''}${(ratio[b.img] || ratio[b.img.slice(2)]) > 1.5 ? ' wide' : ''}">${media(b.img)}${words(b)}</div>` : b.row ? `<div class="set">${b.row.map(media).join('')}</div>` : words(b);
const project = a => { const k = a.tiles[0], w = wall.find(w => (w.img || w.vid) === k); return `<article class="proj"><header><h1>${esc(a.title)}</h1><p>${esc(a.by)}${a.study ? ', study' : ''}${a.url ? `<a href="${a.url}" target="_blank" rel="noopener">${esc(a.link)}</a>` : ''}</p></header><div class="set hero">${a.film ? block(a.film) : media(a.hero || 'w:' + k)}</div>${a.blocks.map(block).join('')}</article>`; };
const projects = arts.map(a => `<template data-art="${a.id}" data-title="${esc(a.title)}">${project(a)}</template>`).join('\n');
/* The articles behind the cards, in numbered sections. Each card finds its own passage, so the pop-up can open on it. */
const reads = JSON.parse(rd('content/reads.json')), flat = s => s.replace(/\*\*/g, '').replace(/\s+/g, ' ').trim();
const reader = Object.entries(reads).map(([k, r]) => `<template data-read-id="${k}" data-title="${esc(r.title)}"><h1>${esc(r.title)}</h1><p class="credit">${esc(r.by)}</p><ol>${r.s.map(s => `<li>${s.map(p => p.img ? `<figure style="--r:${ratio[p.img]}"><img src="media/art/${p.img}.webp" alt=""></figure>` : p.ul ? `<ul>${p.ul.map(l => `<li>${esc(l)}</li>`).join('')}</ul>` : `<p>${inline(p)}</p>`).join('')}</li>`).join('')}</ol><p class="more">${/\/blog\//.test(r.url) ? `<a href="@/#read/${r.url.split('/').pop()}">Open the whole post</a>` : `<a href="${r.url}" target="_blank" rel="noopener">Read the rest at liamhz.com</a>`}</p></template>`).join('\n');
const spot = b => { const i = reads[b.read].s.findIndex(s => s.some(p => typeof p === 'string' && flat(p).includes(flat(b.t).slice(0, 60)))); if (i < 0) throw Error('card not in ' + b.read + ': ' + b.t); return i; };
/* Notes on the wall: small blocks, alone or in a bordered group whose title breaks the line. content/notes.json; no made-up text, each says where it is from. */
const notes = JSON.parse(rd('content/notes.json')), cut = (s, n) => s.length > n ? s.slice(0, s.lastIndexOf(' ', n)) : s;
const opening = p => { const f = facts(p).first, r = p.body.trim().split(/\n\s*\n/).filter(b => !/^[\[#>\-1]/.test(b)).map(b => b.replace(/\*/g, '')); return f.length > 90 ? f : r.slice(0, 3).join(' '); };
const bk = b => {
  if (b.color) return '<div class="bk pic toy" aria-hidden="true"><canvas data-glyph="spectrum"></canvas></div>';
  if (b.post) { const p = posts.find(p => p.slug === b.post); return `<a class="bk" href="@/#read/${p.slug}"><b>${p.title}</b><span>${inline(cut(opening(p), 260))}</span></a>`; }
  if (b.page) return `<a class="bk" href="@/#read/${b.page}"><b>${esc(b.h)}</b><span>${inline(b.t)}</span></a>`;
  if (b.url) return `<a class="bk" href="${b.url}" target="_blank" rel="noopener"><b>${esc(b.h)}</b><span>${esc(b.t)}</span></a>`;
  if (b.art) { const w = b.w ? wall.findIndex(w => w.img === b.k) : -1; return `<button class="bk pic" data-go="art/${b.art}" data-k="${b.k}"${w >= 0 ? ` data-open="${w}"` : ''} aria-label="Open ${esc(arts.find(a => a.id === b.art).title)}">${b.v ? `<video src="media/art/${b.k}.mp4" poster="media/art/${b.k}.jpg" muted loop playsinline data-inview></video>` : `<img src="media/${b.w ? 'wall' : 'art'}/${b.k}.webp" alt="" loading="lazy">`}</button>`; }
  if (b.launch) { const l = launches.find(l => l.id === b.launch); return `<a class="bk pic" href="${l.url}" target="_blank" rel="noopener" aria-label="${esc(l.name)} on X"><img src="media/launch/${l.id}.jpg" alt=""></a>`; }
  if ('song' in b) { const s = songs[b.song]; return `<button class="bk pic" data-song="${b.song}" aria-label="Play ${esc(s.title)}"><img src="media/music/${s.k}-cover.webp" alt=""></button>`; }
  return `<button class="bk txt" data-read="${b.read}" data-at="${spot(b)}" data-t="${esc(b.t)}">${b.h ? `<b>${esc(b.h)}</b>` : ''}<span>${inline(b.t)}</span></button>`;
};
const note = g => `<div class="tile k n${g.blocks.length}" data-r="${g.r[0] / g.r[1]}" data-span="1" data-mine="0" data-h="3"><div class="kg"${g.title ? ` role="group" aria-label="${esc(g.title)}"><span class="kt">${esc(g.title)}</span>` : '>'}${g.blocks.map(bk).join('')}</div></div>`;
for (const g of notes) if (!wall.some(w => [w.img, w.vid, w.post, w.glyph].includes(g.before))) throw Error('no tile ' + g.before);
/* Posts on the wall sit in small groups, like the other notes. */
const sets = [['work', ['how-to-recruit', 'long-range-career-advice', 'progress-updates', 'new-job']], ['storyboards', ['dramatic-scenes', 'fight-scene', 'point-of-view', 'portfolio-projects']]];
const four = i => note({ title: sets[i][0], r: [1, 1], blocks: sets[i][1].map(post => ({ post })) });
/* The visualizer on the wall: collage and stems on the left, every other reading of the song small on the right. One button lies over it all, so a click plays or pauses, except on the stems: those mute one by one. */
const symbols = ['<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12c4-7 14-7 18 0M3 12c4 7 14 7 18 0"/><path d="M12 5.500v3M12 15.500v3" /><circle cx="12" cy="12" r="1.700" class="f"/></svg>',
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="f" d="M12 2.500l2 7.500 7.500 2-7.500 2-2 7.500-2-7.500-7.500-2 7.500-2z"/><path d="M3 7V3h4M17 21h4v-4"/></svg>',
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 20v-8a9 9 0 0 1 18 0v8M8 20v-7.500a4 4 0 0 1 8 0V20"/><path class="f" d="M11 17h2v3h-2z"/></svg>',
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 12L12 4M12 12l7-4M12 12l7 4M12 12v8M12 12l-7 4M12 12L5 8"/><g class="f"><circle cx="12" cy="3.500" r="1.600"/><circle cx="19.400" cy="7.800" r="1.600"/><circle cx="19.400" cy="16.200" r="1.600"/><circle cx="12" cy="20.500" r="1.600"/><circle cx="4.600" cy="16.200" r="1.600"/><circle cx="4.600" cy="7.800" r="1.600"/></g></svg>'];
const vz = k => `<div class="bk pic v-${k}"><canvas data-v="${k}" aria-hidden="true"></canvas></div>`;
const ipod = (cls = '') => `<div class="tile k n4 viz${cls}" data-r="1" data-span="1" data-mine="0" data-h="3"><div class="kg" role="group" aria-label="${esc(songs[0].title)}"><button class="kt"><svg viewBox="0 0 8 8" aria-hidden="true"><path class="a" d="M1 0l6.500 4L1 8z"/><path class="b" d="M1 0h2v8H1zM5 0h2v8H5z"/></svg><span>${esc(songs[0].title)}</span></button>${vz('pic')}<div class="bk pic v-stems"><canvas data-v="stems" aria-hidden="true"></canvas><div class="mutes">${['vocals', 'drums', 'bass', 'everything else'].map((s, k) => `<button aria-label="Mute ${s}" aria-pressed="false">${symbols[k]}</button>`).join('')}</div></div><div class="bits">${['orb', 'vector', 'spectrum', 'scope', 'roll', 'dots'].map(vz).join('')}</div><button class="grow" aria-label="Expand" title="Expand"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13.500 10.500L20.500 3.500M14.500 3.500h6v6M10.500 13.500L3.500 20.500M9.500 20.500h-6v-6"/></svg></button><button class="hit" aria-label="Play ${esc(songs[0].title)}, ${esc(songs[0].by)}"></button></div></div>`;
const slot = { 'how-to-recruit': 0, 'dramatic-scenes': 1 };
const tiles = wall.map((w, i) => (w.post in slot ? four(slot[w.post]) : '') + notes.filter(g => [w.img, w.vid, w.post, w.glyph].includes(g.before)).map(note).join('') + (w.post ? '' : w.score ? ipod() : tile(w, i))).join('\n');
/* The full player: a song opens into it, over the wall or in place of a post. */
const player = `<template data-player><div class="panel music" style="--a:${songs[0].a};--b:${songs[0].b}"><header><div class="who"><h1>${songs[0].title}</h1><p class="by">${esc(songs[0].by)}</p></div><button class="go">Play</button><span class="time n">0:00</span><div class="decks">${songs.map((s, k) => `<button data-deck="${k}" aria-label="${esc(s.title)}, ${esc(s.by)}" title="${esc(s.title)}, ${esc(s.by)}"><img src="media/music/${s.k}-cover.webp" alt=""></button>`).join('')}</div><button class="shrink" aria-label="Shrink back to the wall" title="Shrink (Esc)"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.500 3.500L14 10M14 4.500V10h5.500M3.500 20.500L10 14M10 19.500V14H4.500"/></svg></button></header>
<div class="line" role="slider" aria-label="Seek" aria-valuemin="0" aria-valuemax="30" aria-valuenow="0"><i></i></div>
<div class="board"><div class="pic"><canvas data-m="pic"></canvas></div>
<section class="stems"><div class="marks"><button aria-label="Vocals" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12c4-7 14-7 18 0M3 12c4 7 14 7 18 0"/><path d="M12 5.500v3M12 15.500v3" /><circle cx="12" cy="12" r="1.700" class="f"/></svg></button><button aria-label="Drums" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="f" d="M12 2.500l2 7.500 7.500 2-7.500 2-2 7.500-2-7.500-7.500-2 7.500-2z"/><path d="M3 7V3h4M17 21h4v-4"/></svg></button><button aria-label="Bass" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 20v-8a9 9 0 0 1 18 0v8M8 20v-7.500a4 4 0 0 1 8 0V20"/><path class="f" d="M11 17h2v3h-2z"/></svg></button><button aria-label="Everything else" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 12L12 4M12 12l7-4M12 12l7 4M12 12v8M12 12l-7 4M12 12L5 8"/><g class="f"><circle cx="12" cy="3.500" r="1.600"/><circle cx="19.400" cy="7.800" r="1.600"/><circle cx="19.400" cy="16.200" r="1.600"/><circle cx="12" cy="20.500" r="1.600"/><circle cx="4.600" cy="16.200" r="1.600"/><circle cx="4.600" cy="7.800" r="1.600"/></g></svg></button></div><canvas data-m="stems" aria-hidden="true"></canvas></section>
<section class="roll"><canvas data-m="roll" aria-hidden="true"></canvas></section>
<section class="orb"><canvas aria-hidden="true"></canvas></section>
<section class="dots"><canvas data-m="dots" aria-hidden="true"></canvas></section>
<section class="scope"><canvas data-m="scope" aria-hidden="true"></canvas></section><section class="spec"><canvas data-m="spectrum" aria-hidden="true"></canvas></section><section class="vec"><canvas data-m="vector" aria-hidden="true"></canvas></section></div></div></template>`;
const pages = {
  '': ['Liam Hinzman', shell('', `<div class="wall" data-min="290" data-flair="a">${tiles}</div>${projects}${reader}${panes}${player}`, 'home')],
  'shelf/': ['Shelf, Liam Hinzman', shell('shelf', `<div class="panel"><h1>Shelf</h1><p>Things I've watched, read, or kept a tab open for.</p><input class="find" type="search" placeholder="Search ${shelf.length} things" aria-label="Search the shelf"><ul class="shelf">${shelf.map(s => `<li><a href="${s.url}" target="_blank" rel="noopener"${s.img ? ` data-frames="${frames(s.img)}"` : ''}><b>${esc(s.title)}</b><span>${esc(s.by)}</span><time datetime="${s.seen}">${s.seen}</time></a></li>`).join('')}</ul></div>`, 'post-page')],
};
for (const p of posts) pages[`writing/${p.slug}/`] = [`${p.title}, Liam Hinzman`, shell(p.slug, article(p), 'post-page reading')];

const css = rd('src/style.css'), app = rd('src/glyphs.js').replace('export function', 'function') + rd('src/flair.js') + rd('src/deck.js') + rd('src/app.js');
const data = `window.STORY=${JSON.stringify(Object.fromEntries(launches.filter(l => l.story).map(l => [l.id, l.story])))};window.WALL=${JSON.stringify(wall)};window.SONGS=${JSON.stringify(songs)};`;
const doc = (title, base, head, body, tail) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title><meta name="description" content="Liam Hinzman. Writing, storyboards, animatics and launch films.">${head}</head><body data-base="${base}"><div id="app">${body}</div>${tail}</body></html>`;

{
// The site. One address for both designs: a small screen gets the phone one, anything wider the wall. Each loads only its own style and script.
const D = path.resolve(root, process.argv[2] || '..'), PHONE = '(max-width:860px),(max-height:500px) and (pointer:coarse)';
const put = (f, s) => { fs.mkdirSync(path.dirname(path.join(D, f)), { recursive: true }); fs.writeFileSync(path.join(D, f), s); };
const flat = c => c.replaceAll('BASE', ''), wide = css.replace(/@media \((?:max-width:(?:860|1180)px)\)\{(?:[^{}]|\{[^{}]*\})*\}/g, '');
put('style.css', flat(css)); put('phone.css', flat(wide + rd('src/mobile.css')) + '\nhtml:not(.ready) #app{display:none}\n'); put('app.js', app); put('data.js', data);
put('phone.js', rd('src/glyphs.js').replace('export function', 'function') + rd('src/flair.js') + rd('src/deck.js') + rd('src/mobile.js'));
for (const [k, [t, b]] of Object.entries(pages)) {
  const base = '../'.repeat(k.split('/').length - 1), post = k.match(/^writing\/(.+)\/$/)?.[1];
  const h = b.replace(/ (src|poster|data-src|data-flip)="(media\/)/g, ` $1="${base}$2`).replace(/href="@\/([^"]*)"/g, (_, p) => `href="${p[0] === '#' && !base ? p : (base || './') + p}"`);
  // On a phone a post's own page is the feed with that post open. The shelf has one design.
  const pickd = `<script>(m=>{${post ? `if(m.matches)return location.replace('${base}#read/${post}');` : "if(m.matches)document.documentElement.classList.add('solo');"}m.addEventListener('change',()=>location.reload())})(matchMedia('${PHONE}'))</script>`;
  const head = k === 'shelf/' ? `<link rel="stylesheet" href="${base}style.css">` : k ? `${pickd}<link rel="stylesheet" href="${base}style.css">` : `${pickd}<link rel="stylesheet" href="style.css" media="not all"><link rel="stylesheet" href="phone.css" media="${PHONE}"><script>if(!document.documentElement.classList.contains('solo'))document.querySelector('link[href="style.css"]').media='all'</script><noscript><link rel="stylesheet" href="style.css"></noscript>`;
  const run = k ? `<script type="module" src="${base}app.js"></script>` : `<script type="module">import(document.documentElement.classList.contains('solo') ? './phone.js' : './app.js')</script>`;
  put(k + 'index.html', doc(t, base, head, h, `<script src="${base}data.js"></script>${run}<script data-goatcounter="https://liamhinzman.goatcounter.com/count" async src="//gc.zgo.at/count.js"></script>`).replace('initial-scale=1', 'initial-scale=1,viewport-fit=cover'));
}
// Pictures, video and sound that the pages use, and nothing else.
const said = [...Object.keys(pages).map(k => k + 'index.html'), 'style.css', 'phone.css'].map(f => fs.readFileSync(path.join(D, f), 'utf8')).join('\n'), need = new Set(said.match(/media\/[\w\/.-]+\.\w+/g));
for (const p of posts) frames(p.frames).split(',').forEach(f => need.add(f)); for (const w of wall) { const n = w.img || w.vid; if (n) need.add(frame(n)); if (w.vid) need.add(`media/wall/${n}.mp4`); if (w.flip) need.add(`media/wall/${w.flip}.webp`); if (w.src) need.add(`media/wall/${w.src}.webp`); }
for (const s of songs) for (const x of ['.webp', '-fig.webp', '-cover.webp', '-vocals.m4a', '-drums.m4a', '-bass.m4a', '-other.m4a']) need.add(`media/music/${s.k}${x}`);
for (const f of need) if (!fs.existsSync(path.join(D, f))) { if (!fs.existsSync(path.join(root, f))) throw Error('missing ' + f); fs.mkdirSync(path.dirname(path.join(D, f)), { recursive: true }); fs.copyFileSync(path.join(root, f), path.join(D, f)); }
console.log(Object.keys(pages).length, 'pages,', need.size, 'files in', D);
}
