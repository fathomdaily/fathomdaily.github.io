# Fathom

One surprising subject a day, all the way down. A small static magazine with no dependencies.

## Add an article

1. Copy a file in `content/` and write the new article in the same format.
2. Put its cover image in `assets/covers/` (8:5, such as 2400 × 1500).
3. Run `python3 tools/sizes.py` to make the smaller copies used on pages and in link previews.
4. Run `node build.js` and commit the result.

The finished site is written to `docs/`, which GitHub Pages serves. It is regenerated on every build, so never edit it by hand.

If a narrow card crops the wrong part of a cover, add `focus: left` (or `right`) to the header.

Inside an article: `:::name` places a hands-on piece from `assets/play.js`, `!! number | text` a big number, and `## Timeline`, `## Facts`, `## Quiz` and `## Sources` get their own look. The name readers see above the facts is `facts` in `SITE`, at the top of `build.js`.

`word: saros` in the header is the story's one signature word, set in italics and the orange of the logo wherever it appears. Choose a rare word worth remembering, and explain it in the story. Give other forms after a bar: `word: prion|prions`.

Stories with the same date can be sorted with `order: 2` in the header; higher comes first.

The words of the About page are in `about.md`.

The die is drawn live by `assets/dice.js`, modelled on the terracotta dice of Mohenjo-daro. Browsers without WebGL get the plain CSS die.

## Quote of the day

The home page shows one entry from `quotes.json` per day. Many famous quotations are misattributed, so check the source before adding one. If the quotation is a translation, add `orig` (the original words), `language` (its name) and `lang` (its code, such as `ta`) to show the original below it.

## Comments

Highlights stay in the reader's browser. Public comments need a Firebase project (Google sign-in and Firestore):

1. Publish `firestore.rules` in the Firestore Rules tab.
2. Put the public web settings in `comments.json`: `{"apiKey":"…","authDomain":"…","projectId":"…"}`. These are not secrets; the rules are what protect the data. Never commit a service account key.
3. Run `node build.js`. Without `comments.json`, notes are private and nothing contacts Firebase.

To let someone delete any comment, add a document to the `admins` collection in the console, with their user ID as the document ID.

`assets/auth.js` is built from `tools/auth.src.js`: `npx esbuild tools/auth.src.js --bundle --minify --format=iife --define:__TEST__=false --outfile=assets/auth.js` (needs the `firebase` package).

## Artwork

- `tools/covers.js` renders the covers (needs Playwright and Chromium).
- `tools/logo.py` builds the logo files (needs `fonttools` and `brotli`).

Fonts: Jost and Source Serif 4, under the licences in `assets/fonts/`. Photo credits are in each article's captions.
