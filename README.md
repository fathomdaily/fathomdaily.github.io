# Fathom

One surprising subject a day, all the way down. A small static magazine with no dependencies.

## Add an article

1. Copy a file in `content/` and write the new article in the same format.
2. Put its cover image in `assets/covers/` (8:5, such as 2400 × 1500).
3. Run `node build.js` and commit the result.

The finished site is written to `docs/`, which GitHub Pages serves. It is regenerated on every build, so never edit it by hand.

## Artwork

- `tools/covers.js` renders the covers (needs Playwright and Chromium).
- `tools/logo.py` builds the logo files (needs `fonttools` and `brotli`).

Fonts: Jost and Source Serif 4, under the licences in `assets/fonts/`. Photo credits are in each article's captions.
