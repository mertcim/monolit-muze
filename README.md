# MONOLİT // Digital Museum

**Five Centuries Museum**: an interactive digital museum that takes you through 23 masterpieces,
from 1434 to 1942, as you scroll. The site itself is in Turkish. It uses no external libraries,
cookies, trackers or ads; everything is served from its own files.

**Live:** https://mertcim.github.io/monolit-muze/

## Halls

1. **Opening**: Golden-ratio geometry draws itself in brass on a dark gallery-green wall. As you
   scroll, the frame grows, Edward Hopper's *Nighthawks* fills the screen and its wall label rises
   from inside the painting.
2. **Why this museum?**: An introduction that lights up line by line as you scroll.
3. **Hall index**: Quick access to the Renaissance, Baroque, Romanticism, Light and Modern halls.
4. **Interludes**: Artworks between sections that open in four different ways: full screen
   (*The School of Athens*), from the left (*Las Meninas*), from below (*The Raft of the Medusa*)
   and from the right (*Wanderer above the Sea of Fog*).
5. **Time corridor**: Vertical scrolling turns into a horizontal timeline of all 23 works; a
   "skip corridor" button lets you pass it.
6. **Period halls**: Each period's works in framed cards, with the story behind each work and a
   "Did you know?" note.
7. **Anatomy of a painting**: Peel back the *Mona Lisa* layer by layer: the poplar panel, Raphael's
   c. 1504 drawing of its early state, sfumato and varnish.
8. **Portraits** and **Personal tour**: A fan of portraits, and a custom route built from the period,
   mood and length you choose.

Also: artwork search (`/` key), mobile-friendly layout, and quiet classical music (Bach and
Beethoven) with a panel for play/pause, volume and track choice.

## Design

A museum after closing time: a dark gallery-green wall (`#17201b`), brass accents (`#c2a36b`),
paintings in wooden frames with a brass fillet, and the Sitka serif throughout. Wall labels follow
museum convention: artist, title in italics, then the year on its own line.

## Run locally

```powershell
python serve.py
```

Then open `http://127.0.0.1:8088/` in your browser. The server only accepts connections from this
computer.

## Tests

```powershell
python tests/run_tests.py
```

Checks image and audio file signatures, artwork data integrity, the absence of external links, the
Content Security Policy (CSP) and the local server's security headers.

## Project structure

- `index.html`: Page skeleton and strict Content Security Policy
- `styles/`: `tokens.css` (colors and type), `layout.css` (top bar, menus, dialogs),
  `sections.css` (halls)
- `scripts/data.js`: Turkish texts for the 23 works; **edit this file to add artworks**
- `scripts/gallery-build.js`: Builds the cards, corridor and interludes from the data
- `scripts/smooth-scroll.js`, `canvas-hero.js`, `filmstrip.js`, `reveals.js`: Scroll effects
- `scripts/audio.js`: Background music and music panel
- `scripts/interactions.js`: Menu, search, artwork dialog, personal tour
- `assets/art/`, `assets/audio/`: Images and music
- `serve.py`: Local preview server
- `tests/run_tests.py`: Tests

## Sources and copyright

Painting images and music recordings come from Wikimedia Commons; licenses and sources are listed
in [`CREDITS.md`](CREDITS.md). *Nighthawks* (Edward Hopper, 1942) is in the public domain in the
United States; for its status in other countries, see the note in `CREDITS.md`.
