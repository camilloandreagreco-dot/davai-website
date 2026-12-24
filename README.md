# davai.si

The davai.si website. Static, no build step, served by GitHub Pages from `main`.

- `index.html` the page
- `style.css` the look (palette, type, windows)
- `pixels.js` draws every illustration: the telephone, the sky, the poles (no image files)
- `app.js` what moves: example call, tab pile-up, call game, race, calculator, form
- `shots/` real Davai screens with made-up people, a wide and a phone (`-m`) version of each
- `demo.html` makes davai.si/demo a link to the form
- `fonts/` Inter, Geist Mono, Departure Mono (all SIL Open Font License)

Headline sizes: each `.fit` headline carries `--d` and `--m`, the width of its longest line in em for wide screens and phones. Change them when you change the words.

The form: `READY` in `app.js` is false until enquiries.trustpavilion.com has delivered a real test enquiry. While it is false, the visitor's own mail app sends the request. When it is true, the form posts there, and falls back to the mail app if the answer isn't ok. Never put the inbox address in this repository.
