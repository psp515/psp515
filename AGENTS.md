# AGENTS.md

Instructions for agents (and humans) working on this repo.

## What this is

`psp515/psp515` — GitHub profile repo, doubling as the source for a personal
landing page. The page lives entirely under [`docs/`](docs/): a static Astro
site with no UI framework, deployed to GitHub Pages by
[`.github/workflows/deploy-docs.yml`](.github/workflows/deploy-docs.yml).

The repo root also still holds the GitHub-profile [`README.md`](README.md) —
unrelated to the site, don't touch it when working on `docs/`.

## Setup

```
cd docs
npm install
```

Node 22+. No other services, no `.env` file, no secrets — everything the
site needs is either static content or a public, unauthenticated fetch
(GitHub's REST API, browser-side, at runtime — see Studies below).

## Commands

Run from `docs/`:

| Command | Does |
|---|---|
| `npm run dev` | Dev server with hot reload. |
| `npm run build` | Static build to `docs/dist/`. Fails the whole task if it fails — treat any build error as a real bug, not a warning. |
| `npm run preview` | Serves the built `dist/` (what actually ships) on a local port. |
| `npm run check` | `astro check` — type-checks `.astro` files and the TS data modules against `tsconfig.json` (`astro/tsconfigs/strict`). |

## Testing

There is no test framework (no Vitest/Playwright/etc. configured) and none
should be added speculatively. This is a static content site; the
meaningful checks are:

1. **`npm run build` must succeed.** This is the primary correctness check —
   it type-checks every `.astro` file and catches broken imports, bad props,
   and malformed frontmatter.
2. **`npm run check` for TS-only issues** in `src/data/*.ts` / `src/lib/*.ts`
   before they reach a component.
3. **After building, smoke-test the actual routes** — `npm run preview`,
   then hit each of the six pages and confirm 200s and that nothing is
   visually broken:
   ```
   npm run preview &
   curl -s -o /dev/null -w "%{http_code}\n" http://localhost:4321/
   curl -s -o /dev/null -w "%{http_code}\n" http://localhost:4321/timeline/
   curl -s -o /dev/null -w "%{http_code}\n" http://localhost:4321/studies/
   curl -s -o /dev/null -w "%{http_code}\n" http://localhost:4321/pl/
   curl -s -o /dev/null -w "%{http_code}\n" http://localhost:4321/pl/timeline/
   curl -s -o /dev/null -w "%{http_code}\n" http://localhost:4321/pl/studies/
   ```
   `astro preview` prints the port it actually bound (it will pick a
   different one if 4321 is busy) — read that from its own log line rather
   than assuming.
4. **When changing `Nav.astro` or `src/lib/paths.ts`**, specifically check
   `aria-current="page"` on the active nav link and `aria-current="true"` on
   the active language toggle, on more than one page — this routing logic
   has no other safety net:
   ```
   grep -o 'aria-current="[^"]*"[^>]*>[A-Za-z]*<' dist/timeline/index.html
   ```
5. **The Studies page fetches GitHub at runtime, client-side** — it cannot
   be verified by curling the static HTML (the list is empty until JS runs
   in a browser). If you change `StudiesFeed.astro`, check its three states
   by hand in an actual browser: loading (skeletons), success (real repo
   cards), and failure (rate-limited or offline — the amber error panel with
   "Try again"). There's no CI coverage for this; don't claim it works
   without having actually watched it load once.

There's no linter/formatter configured either — match the existing style in
the file you're editing rather than reaching for a new tool.

## Project structure

```
docs/
  astro.config.mjs      base path (env BASE_PATH, default "/"); site URL
  src/
    data/                all content, typed, bilingual — edit here, not in components
      types.ts            I18n, TimelineEntry, StoryScene, Hobby, etc.
      profile.ts           hero copy, stack groups, status strip, page heads
      timeline.ts           every timeline entry: work, studies and projects
      hobbies.ts             the off-hours list
      story.ts                the home page's pinned scroll story (scenes + copy)
      nav.ts                  nav page list + labels
      icons.ts                 inline SVG paths (backdrop glyphs, account marks, hobby icons)
    lib/
      paths.ts            builds "/", "/pl/", "/timeline/", "/pl/timeline/" etc. from base + lang
      pixels.ts           24x24 LED pictures the story morphs between
      sunrise.ts          sky, sun, sea and lowlands past the summit
      sketch.ts           noise + pencil-line ridges used by terrain.ts
      terrain.ts          the valley: camera, trail, drawing (home + timeline)
    layouts/
      Layout.astro        <html> shell: fonts, Nav, Backdrop, slot, Footer
    components/            presentation only — take data + lang as props, no content
    pages/                 EN routes: index.astro, timeline.astro, studies.astro
      pl/                   PL mirrors of the same three routes
    styles/global.css      all tokens + component CSS (one file, no CSS-in-JS)
  public/favicon.svg
  public/badges/         README badges for other repos (self-contained SVGs)
```

## Content model — read this before editing copy

Every piece of user-facing text is an `I18n` object: `{ en: "...", pl: "..." }`.
There is **no runtime language switch** — EN and PL are separate static
routes (`/foo/` vs `/pl/foo/`), each page passes a fixed `lang` prop down
through its components, and components just pick `field[lang]`. When you add
or edit an entry in any `src/data/*.ts` file, both `en` and `pl` are
required — there's no fallback language.

To add a timeline entry: put it in `timeline.ts` in date order. Projects live
there too; there is no separate projects page (`/projects/` redirects, see
`astro.config.mjs`). Sides alternate by position. `kind` picks the colour
(`work` / `edu` / `project` / `life` — see the palette in `global.css`'s
`:root`). `repos` groups several small repos into one entry.

The home page's scroll story (`Story.astro`) takes one scene per entry in
`story.ts`; `shape` names a picture in `src/lib/pixels.ts`. It is pinned only
with JS, `prefers-reduced-motion: no-preference` and enough viewport height —
otherwise the same scenes render as a static list, so check both when changing
it. Pinned, it advances by itself and stops at the last scene; user input holds
it back, and the button in its footer pauses it. `Terrain.astro` draws the valley behind it.

The timeline page (`Flight.astro`) is a walk through the same valley: entries
are points on the trail that grow and open into cards; the last five climb a
mountain, and the final entry is always its summit. `hill: true` puts a stop on a hill,
`minor: true` shortens its pause during playback.
Past the summit the sun rises over the lowlands (`sunrise.ts`) and the hobbies
drift by as clouds. It has the same plain
list fallback, under the same conditions, so check both there too. Cards must
fit on a phone screen — keep entry texts short.

Avoid CSS gradients and masks on things that first appear mid-scroll: each one
cost a dropped ~0.3 s frame on a first visit.

## Routing / base path

`astro.config.mjs` sets `base: "/"` and `site: "https://psp515.com"` — the
site is served at the apex of the custom domain (`docs/public/CNAME`), so
every path is root-relative. If this ever has to serve from a subpath again
(e.g. raw GitHub Pages at `psp515.github.io/psp515`), change `base` there
and nothing else. Don't hardcode path prefixes in components — always go
through `import.meta.env.BASE_URL` + `withBase()` from `src/lib/paths.ts`,
or a page/nav link will silently break if `base` changes.

## Deploy

`.github/workflows/deploy-docs.yml` builds `docs/` with `withastro/action@v4`
and deploys via `actions/deploy-pages@v4`, triggered on push to `main` when
`docs/**` or the workflow file itself changes. No separate step needed
beyond merging to `main` — don't add a manual build/deploy step elsewhere.
