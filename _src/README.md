# liamhz.com

    node _src/build.mjs       # rewrites index.html, writing/, shelf/, and the .css and .js beside them. No dependencies.

Edit what is in this folder, then build. GitHub Pages does not publish folders that start with an underscore. Pictures, video and sound live in /media.

Two designs share one address and one set of content. src/app.js and src/style.css are the wall, for wide screens. src/mobile.js and src/mobile.css are the feed, for phones and anything up to 860px. src/deck.js, the player, is in both. A page picks one before it draws (PHONE in build.mjs), and links such as /#read/quotes work in either.

A video's story, shown under it on phones, is "story" in content/launches.json.

- New wall piece: drop a file in media/wall/ and add a line to content/wall.json (order = position, "span": 2 = double width, "mine": 1 = yours).
- New post: add content/writing/<slug>.md. Front matter: title, kind, by / url / site (credit and "read the rest" link, for borrowed placeholders), frames (pictures for the hover preview, first one shown first), pull (the quote on its poster). Then add the slug to "order" in build.mjs, its hover colours to "ramps" and style.css (.lead[data-post=...]), and optionally a crop for its first picture to FOCUS in src/app.js.
- New launch: add to content/launches.json, plus media/launch/<id>.mp4 and .jpg.
- Music: content/music.json holds each song's notes, chords, hits and envelopes, read from its four stems (vocals, drums, bass, the rest). Songs, covers and video frames belong to the artists and are placeholders; so are the posts by Slava Akhmechet and Joscha van Deijk. Replace them before going public.
- Music pictures: each song has media/music/<k>.webp (six 4:5 shots, 3x2) and <k>-fig.webp (two cut-out figures with transparency, side by side). src/deck.js pastes, cuts and drags them on the drum hits.
- The four marks beside the waveforms solo a stem (also keys 1-4).
- Post groups on the wall: "sets" in build.mjs. The iPod Touch group is ipod() there and viz() in src/app.js.
- Liam's own posts: front matter has "own: 1" and the body is HTML from liamhz.com.
- An open post fills the screen beside the compact left column: paneRail() and fold() in src/app.js. Its one or two word labels are in content/short.json; add one for each new title.
- The visualizer uses the same compact column as an open post. Stems scroll past a fixed line in step with the notes; the dots at the bottom are the whole song.
- Art projects: content/art.json. Every wall picture must be listed in one project's "tiles". Blocks, in order: {"t": [paragraphs], "big": 1, "cite": "who"} is text; {"row": [pictures]} is a row; {"img": picture, "t" or "script" or "list", "flip": 1} is a picture beside text; {"launch": "<id>"} plays a launch video with sound. "film" on a project puts a Vimeo film at the top. "w:name" means media/wall, "v:name" a video in media/art, a bare name media/art/<name>.webp.
- Notes on the wall: content/notes.json. "before" names the tile a note sits in front of, "r" its proportions; one block stands alone, four with a "title" become a bordered group. A block is {"t", "h", "from"} text, {"post"}, {"url"}, {"art", "k"} a picture that opens a project, or {"color"} the glass.
- content/reads.json: the articles behind the small cards, in numbered sections. A card names one with "read" and must quote it word for word.
- The player: a song opens over the wall in the same dialog as a post (openMusic, openSong, morph in src/app.js). viz() is the small version, on the wall and as the card when a song is hovered (peek, unpeek).
