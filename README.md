# Cyrus Yin — portfolio

A single-page portfolio built with React 19, TypeScript and Vite. No UI kit, no animation
library, no trackers: the page is hand-written CSS.

## Run

```bash
npm install
```

```bash
npm run dev
```

Open <http://127.0.0.1:5180>. Append `?lang=en`, `?lang=zh-Hant` (Traditional Chinese) or
`?lang=zh-Hans` (Simplified Chinese) to force a language; otherwise the page follows the saved
choice, then the browser language (`zh-CN` / `zh-SG` / `zh-Hans` → Simplified, any other `zh` →
Traditional).

## Check and build

```bash
npm run check
```

That runs the type check, the unit tests and a production build into `dist/`. The build uses a
relative base path, so `dist/` can be served from any static host or sub-folder (Vercel, GitHub
Pages, Netlify, Cloudflare Pages) with no configuration.

## Layout

| Path | Responsibility |
| --- | --- |
| `src/content/` | All copy and data, in English, Traditional Chinese and Simplified Chinese. Edit here to change what the site says. |
| `src/lib/` | Logic behind the exhibits (autoplay policy, Polaris game loop), collapse state (`fold.ts`) and shared hooks. |
| `src/components/shell/` | Status bar, command palette, layout inspector, backdrop, section heading, collapsible `Fold`. |
| `src/components/hero/` | Hero and the exploded-phone scene (CSS 3D, no WebGL). |
| `src/components/sections/` | Profile, Experience, Skills, Projects, Contact. |
| `src/components/exhibits/` | Autoplay sketch, live frame (UFC), screenshot gallery (Battlegrounds), Polaris demo. |
| `src/styles/base.css` | Design tokens, reset and shared primitives. |
| `tests/` | Vitest suites for `src/lib/` and content integrity. |
| `public/` | CV, favicon and the Battlegrounds screenshots (placeholder art only). |

## Editing content

- **Profile, experience, education, contact**: `src/content/profile.ts`
- **Projects**: `src/content/projects.ts`. Each project has an `idea`, three `facts`, a
  `performance` list (a `metric` must come with a `metricLabel` saying what it measures), a
  `perfNote` stating where the figures come from, and a short `outline`.
- **Skills**: `src/content/skills.ts`. This mirrors the "Technology & Tools" section of the CV
  and nothing else; technologies used only in the side projects are listed on each project.

Every string is an `{ en, zh, zhHans }` value (`zh` = Traditional, Taiwan usage; `zhHans` =
Simplified, Mainland usage) and all three are required by the type system. The Simplified copy is
not a character-by-character conversion: it uses Mainland terms (项目, 性能, 信息流, 默认, 源代码,
截图, 回放 …) and keeps English technical names such as Feed, Grid, draw call and Bot as they are.
A test fails if a Traditional-only character slips into `zhHans` or the other way round.

## Things worth knowing

- **Keyboard**: `I` toggles layout bounds, `⌘K` / `Ctrl K` or `/` opens the command palette.
- **Every section and every project chapter collapses.** Click its heading (the +/− mark).
  Following a link to something inside a collapsed section opens it first. The command palette
  has "Collapse all sections" and "Expand all sections". Nothing is remembered between visits.
- **The UFC preview is the production site in an iframe.** It loads only when scrolled near, and
  a click-to-interact shield keeps it from trapping page scroll.
- **The Battlegrounds demo is `https://bg.cyrusyin.dev/?noart` in the same frame** (`BG_DEMO_URL`
  in `src/content/projects.ts`). The page checks once whether that host answers; if it does not,
  the chapter shows only the screenshots and its local-only status. The game server must list
  this site in its `frame-ancestors` (`deploy/Caddyfile` in HSBattlegroundsCounterfeit).
- **Hosting**: the site is meant for `https://cyrusyin.dev` on Vercel (Vite is detected; build
  `npm run build`, output `dist`). Moving it means updating `index.html` (canonical, `og:url`)
  and the game server's `frame-ancestors`.
- **Performance figures on the project pages are quoted from each repository's own notes**
  (`docs/m8-report.md` in ufcDataBoard, `docs/HANDOVER.md` in HSBattlegroundsCounterfeit). They
  are local measurements, and each project says so under its list.
- **There is no CV download for now.** The supplied CV includes a phone number, so it is not
  published. To add one, put a copy without the number in `public/` and set `CV` at the top of
  `src/content/profile.ts`; the hero, contact and command-palette links appear again.
- The feed autoplay sketch is an illustration written for this site, not company source code.
