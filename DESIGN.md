# Portfolio design system

This is the working source of truth for the visual and interaction layer. It documents what exists today, not an aspirational system. Update it when a token or rule changes.

## Principles

- Editorial dossier, not a SaaS landing page: serif display type, mono metadata, hairline rules, restrained color.
- The work is the proof. Decoration stays quiet; the ProcureFlow evidence and case-study copy carry the page.
- One accent family (gold/rust) plus a muted sage for availability/success. No gradients used as decoration, no glassmorphism, no floating card shadows.
- Accessibility is part of the system: focus, reduced motion, contrast and touch sizing are not optional polish.

## Color tokens

Defined in `src/index.css` under `:root`, `:root[data-theme="dark"]` and `:root[data-theme="light"]`.

| Token | Dark | Light | Use |
|---|---|---|---|
| `--bg` | `#161310` | `#F7F4ED` | Page background |
| `--bg2` | `#0E0B08` | `#EFECE3` | Insets, hover surfaces |
| `--card` | `#211A13` | `#FCF9F2` | Cards, panels |
| `--line` | `#3B2F23` | `#DDD8CD` | Visible hairlines |
| `--line-soft` | `#2A2118` | `#E7E2D6` | Internal dividers |
| `--ink` | `#F2EAE0` | `#191713` | Primary text |
| `--muted` | `#CFC5B8` | `#57534D` | Body copy |
| `--faint` | `#A89C8D` | `#5F5A52` | Metadata, captions |
| `--gold` | `#D9A441` | `#7C5C2E` | Accent, links, focus |
| `--gold-hi` | `#F0C778` | `#5C4421` | Hover accent |
| `--gold-deep` | `#B57F2E` | `#5C4421` | Borders, active accent |
| `--rust` | `#C97E4E` | `#8A5A33` | Secondary warm accent |
| `--sage` | `#8FB58A` | `#6B7F5E` | Availability/success |
| `--danger` | `#EF4444` | `#B91C1C` | Errors |

Rules:

- `--sage` is a status color, not a decorative accent. Keep it green in both themes.
- Do not add a one-off accent variable. The amber variants intentionally resolve to `--gold`; the palette is already small.
- Contrast is measured after animations settle. Hover transitions must not be used as evidence of final contrast.

## Typography

- **Display:** Newsreader, 500, tight leading (`1.06` hero, `1.1` section headings). Italic is reserved for small asides, never for one word of a headline.
- **Body and UI:** Inter, 400/500/600, body `1.65`, small metadata `1.6`.
- **Metadata:** JetBrains Mono, uppercase, `0.56`-`0.72rem`, letter-spacing `0.04`-`0.14em`.
- Reading prose in cards, dialogs and notes is **0.9rem / 14.4px** at `1.65`; captions and secondary metadata are `0.62`-`0.68rem`. Purely structural mono labels may be smaller.
- Headings use `text-wrap: balance`; paragraphs and list items use `text-wrap: pretty`.
- Long prose is justified from **720px** up with `hyphens: auto`, `text-align-last: left` and `text-justify: inter-word`. Below 720px it stays left-aligned: narrow justified columns create rivers and stretched gaps.
- Long prose is capped at **68ch**. Static pages use a **760px** wrap so the text keeps a readable measure while meta blocks and screenshots can run wider.
- Fonts are self-hosted and preloaded, including the italic Newsreader face used for small asides. `font-display: optional` is deliberate: the page must not wait on a font.

## Spacing and layout

- Tailwind utilities and the component layer share a 4px rhythm. Prefer `4, 8, 12, 16, 20, 24, 32, 40, 48, 64` steps.
- The page max width is 1120px for content; the hero can expand to 1360px on wide screens.
- Mobile hero uses a named portrait scale below 480px (`38vw`, clipped to 100–190px). The contact strip must clear the fixed dock; the mobile suite checks 320, 375, 390 and 430px.
- `content-visibility: auto` is used for below-fold sections. Any screenshot or text assertion must render the section first.

## Radius, elevation and borders

- One radius token: `--r` = 4px dark, 0px light. Circles use `50%`.
- Elevation is flat. Cards use a 1px hairline, not a shadow. Dialog and thumbnail shadows are deliberate one-off depth for overlays; do not add shadows to normal cards.
- The tooltip’s 8px radius is a one-off overlay treatment, not a card rule.

## Motion

- Tokens: `--ease-snap` and `--ease-drift`.
- Durations: 0.2–0.6s for UI; reveal and entrance motion stays under 0.6s.
- `@media (prefers-reduced-motion: reduce)` must reset transforms, not just remove animations. The dock’s resting transform is `translateX(-50%)`, and it must remain on screen.
- No autoplaying media. The ProcureFlow demo is click-to-play with native controls when JavaScript is unavailable.

## Components

- **Dock:** fixed bottom, 42px controls on desktop, 32px at 320px wide. It is navigation, not a toolbar; it must not cover the hero contact strip.
- **Top pills:** language, theme and CV. Live inside a `<header>` landmark.
- **Project card:** one thumbnail carousel, role, description, optional delivered scope, engineering notes, tags, explore action. The featured card is the first flagship.
- **What I do:** four capability blocks in a two-column grid. The fifth block spans both columns with a two-column feature layout: capability copy and a visible engineering note on the left, and an OdemLab at-a-glance panel with client, year, team and stack on the right. It stacks below 900px, so private team work is named without implying a public repository.
- **Project dialog:** native `<dialog>`, focus trap, Escape, scroll lock, focus return. Tab wraps inside the dialog and lightbox.
- **Static case-study pages:** the meta grid spans a final odd item across both columns, so a five-item record never leaves an empty cell. Three screenshots use either a full-width lead image plus two halves, or a three-up portrait row; both collapse to one column below 640px.
- **Error and 404 states:** the React fallback is a `<main>` with automatic heading focus; both it and the 404 use a flat card-matched panel with a 2px gold top border, no shadow, and 100svh centering on mobile.
- **Image states:** loading is a silent skeleton with no layout shift and reduced-motion-safe animation. Failures show a short label and a 44px retry, never an empty frame.
- **Buttons:** ink primary (`btn-gold`), hairline ghost. No sheen or glow.
- **Contact form:** floating labels, inline errors from the typed dictionary, Web3Forms or `mailto:` fallback.

## Project data

`src/i18n-data.ts` exports:

- `PROJECT_IDS` — stable order: `odemlab`, `procure`, `med`, `fit`, `campus`, `sum`, `iot`.
- `PROJECT_TAGS`, `PROJECT_THUMBS`, `PROJECT_GALLERIES` — records keyed by those IDs, not positional arrays.
- Copy lives in `t.work.projects`, in the same order as `PROJECT_IDS`. If you reorder the copy, update `PROJECT_IDS` and the metadata assertions; Smart Campus is the canary in `e2e/navigation.spec.ts`.

The card receives its thumb, tags and gallery from the ID. Do not reintroduce `PROJECT_TAGS[i]` indexing.

## Content surfaces

One fact often appears in several places:

- `src/i18n-data.ts` for the React app.
- `index.html` and `scripts/fr-fallback.html` for no-JS.
- `public/work/*/index.html` for static case studies.
- `public/portfolio.json` and `public/llms.txt` for machine-readable data.
- `README.md` for the repository.

When a release fact changes, update all of them and run the raw-HTML SEO test. The ProcureFlow status is the current example: v0.1.0 is the tagged, unsigned release candidate (29 November 2026), main runs Java 25 LTS and Spring Boot 4.1.3 with post-tag hardening, and no newer candidate or tag exists.

## Accessibility contract

- Skip link, one `<main>`, labelled navigation landmarks, sequential headings.
- Visible `:focus-visible` outline: 2px `--gold`, 3px offset.
- Minimum target 24×24 CSS px; primary controls aim for 44px. Dock controls at 320px are intentionally compact and documented.
- Disabled controls use reduced opacity and `cursor: not-allowed`; pressed controls get an opacity or 1px press state. Static case studies and the 404 also carry active and reduced-motion rules.
- Dialog and lightbox: initial focus, Tab wrap, Escape, focus return, body scroll lock.
- Reduced motion: no entrance transforms left behind, no shimmer or spinner animation.
- Custom cursors only on fine pointers and only when reduced motion is not requested.

## Hosting constraints

- GitHub Pages serves static files and cannot set response headers. The homepage uses a meta CSP; the static notes carry a meta CSP too. Do not describe `http-equiv` as equivalent to a server header.
- GoatCounter is loaded after first paint. It records page views and event counts; the site does not send custom `meta` values because the current script ignores them.

## Anti-slop audit (December 2026)

Checked against `src/`, `public/` and `src/index.css`. "Found" means it exists today. Every finding gets a replacement, not just a ban.

| Pattern | Found | Where | Replacement |
|---|---|---|---|
| Arrows on every button | Yes | 13 `&rarr;` spans: Hero, Work, WhatIDo, ProjectDialog, ProjectLightbox, Contact | Keep one arrow on the primary hero CTA and on dialog next/previous. Drop the rest: a link with hover feedback does not need an arrow. |
| Little dots between words | Yes | 47 `·` separators in `i18n-data.ts`, plus a few labels in components | Keep `·` only in true one-line metadata (dates, tags). Use commas or separate lines in prose and card roles. |
| Overusing eyebrows | Yes | A `kicker` above all seven sections, plus the hero eyebrow, the dialog kicker and the aside kicker | Keep the hero availability eyebrow. Drop the per-section kickers: the H2 already says it. |
| Beam or cream backgrounds | No beam. The cream tone is the light theme | `--bg` light `#F7F4ED` | Keep: it is paper, not a gradient beam. |
| One italic word in the headline | Yes | `titleEm` in the hero H1 (`<em class="hero-title-em">`) | Set the headline in one voice, or rewrite the sentence. Italic stays for small asides, not one word of an H1. |
| Sparkle icons | No | - | Keep it that way: no decorative glyphs. |
| Everything in a card | Partly | 7 project cards, 5 capability cards, 4 job cards, plus contact/about panels | Cards stay for projects (they are the work). Flatten capability and job cards into editorial rows with a hairline. |
| The word "quiet" | No | - | - |
| Numbered sections | Yes | `sec-num` 01-07 on every section, `cap-num` 01-05 on capability cards | Drop both. The numbers imply an order the page does not have. |
| Pulsing green dots | No pulse | Seven static sage/gold dots (`.hero-eyebrow-dot`, `.about-current-dot`, `.contact-brief-dot`, `.direct-loc-dot`, `.lang-dot`, `.tech-item-dot`, `.job-marker-dot`) | Keep one status dot (availability). Remove the list-marker dots: a bullet or a label is enough. |
| Blurry glows behind the hero | No | The only blur is the project-thumbnail backdrop and the infinite `photo-shimmer` on the portrait | Keep the thumbnail blur (image treatment). Remove the shimmer animation on the portrait. |
| Instrument Serif | No | Display face is Newsreader | - |
| Colored left borders | Yes | 8 `border-left` accents: `.result`, `.engineering-highlight`, `.pd-differently`, `.edu-row`, `.contact-brief`, `.stack-layer`, `.about-current`, `.about-langs` | Keep at most one semantic use (the contact status). The rest get a plain hairline or a mono label. |
| Three icon cards in a row | Not exactly | The capability grid is 5 cards in 2 columns, each with a mono spec "icon" and a number | Replace with a short editorial list, or 2 cards. |
| Pills above the headline | No | The top-right pills are language/theme/CV controls inside the header, not decoration above the H1 | Keep them where they are. |
| The word "real" | Yes, 2x | "real failures", "real decisions" in hero/about prose | Not slop. Keep, or use "genuine"/"actual" if it starts to repeat. |
| Made-up stats | No | Every number is sourced (test counts, DTOs, dates) | Rule: no number without a source in the same sentence or a linked note. |
| Two-word sentences | No | Shortest subs are "The short version." / "La version courte." | Keep full sentences: no fragment headlines. |
| Sections fading on scroll | Yes | `.reveal`, `.reveal-left/right/scale`, `.stagger-item` driven by IntersectionObserver on every Section | Remove the per-section entrance. Content is either there or not. Keep the reduced-motion rules. |
| Dithering | No | - | - |

Rules that keep the page human:

- Decoration must carry meaning: one status dot, one accent per block.
- Prefer a hairline and a label over a colored callout, a card or a badge.
- No entrance choreography on the content the reader came for; motion belongs to feedback (hover, open, submit).
- If a number appears, name its source. If a word is emphasised, the sentence must work without the emphasis.

### What the research says

These are published AI-default tells, not one reviewer's taste:

- Anthropic's own `frontend-design` guidance names the "template chrome" cluster: a tracked all-caps eyebrow above every heading, meta strings joined with middle dots (`A · B · C`), a mono face for small labels, and a `→` appended to link and button text. This page had all four at audit time.
- Eyebrow guidance converges on a count. Use at most one per page, and only when it says what the heading cannot. mblode's rule flags more than two; Sleak's reference says the default is none. Seven sections carried one.
- Numbered markers belong to real sequences only. The section numbers and capability numbers were not a sequence a reader follows.
- A single italic or colored word in a headline is listed as a default tell by Anthropic, Lookjar and nyrthoughts. The hero did it.
- Colored left borders are "a Bootstrap alert in a suit" (SCALR) and part of the AI-detail cluster (NxtLevelCode). Eight existed.
- Scroll-reveal fades hide content from fast scrollers, find-in-page and failed JavaScript, and can shift layout (Data Daily, freedesignmd, kruglov). Every section used one.
- The warm cream, serif, mono-label and accent combination is its own recognized cluster ("warm editorial", the "Claude look"). Lookjar's measured threshold: one habit is taste, three together read as generated. Cream is 4% of real homepages, a serif headline 13%, an italic word 2%. Swapping cream for another default just moves the trap. Keep the palette and remove the chrome around it.
- Arrows on links earn their place only for "leaves the app" or next/previous. Visa and Hacktron say in-app navigation never shows the arrow; NN/g says use arrows sparingly because they are the weakest clickability cue.

### How to eliminate each one

- **Scroll reveals**: delete the `reveal`/`stagger` calls from `Section.tsx` (and the variants in `hooks.ts`). If an entrance is kept, content must be visible by default and only hidden after JavaScript confirms it can reveal it, trigger once, and never on the hero. Removing is the recommended option here.
- **Eyebrows**: stop rendering `kicker` in `Section.tsx`. Keep the hero availability line, which carries a fact (date window, location).
- **Numbers**: remove `num` from `Section` and `cap-num` from the capability cards. If a real sequence appears later, number that flow only.
- **Italic headline word**: drop the `<em>` in `Hero.tsx` and set `titleEm` as plain text, or rewrite the sentence so no emphasis is needed.
- **Middle dots**: keep `·` in true one-line metadata (dates, tags) and use a comma, colon or a new line in prose and card roles. Mark decorative separators `aria-hidden`.
- **Arrows**: keep one on the primary hero CTA and on external links that leave the site; remove from in-page links and secondary buttons.
- **Cards**: keep project cards (each project is a separate object). Render capability and job entries as rows separated by hairlines.
- **Left borders**: keep one semantic use (contact status). Replace the rest with a hairline or a small mono label.
- **Dots**: keep the availability dot. Remove list-marker dots.
- **Shimmer**: remove the infinite `photo-shimmer` on the hero portrait.

Sources: [Anthropic frontend-design](https://github.com/anthropics/skills/blob/main/skills/frontend-design/SKILL.md), [mblode eyebrow rule](https://github.com/mblode/agent-skills/blob/main/skills/ui-design/rules/slop-eyebrow-overuse.md), [Sleak eyebrows](https://github.com/aaoa-dev/Sleak/blob/main/references/section-eyebrows.md), [Lookjar: 65 sites measured](https://lookjar.com/blog/website-looks-ai-generated), [SCALR: 20 signs](https://scalr.sg/blog/20-signs-a-website-was-made-by-ai/), [NxtLevelCode: removing AI slop](https://nxtlevelcode.com/blog/remove-ai-slop-website-design/), [Data Daily: scroll fade is a UX antipattern](https://datadaily.news/scroll-fade-ux-antipattern), [freedesignmd: scroll reveal](https://freedesignmd.com/lexicon/scroll-reveal), [kruglov: scroll-triggered reveals](https://kruglov.net/en/blog/scroll-reveal-animations), [Visa link usage](https://design.visa.com/components/link/usage), [Hacktron links and buttons](https://design.hacktron.ai/design-system/ui-patterns/links-and-buttons), [NN/g clickable elements](https://www.nngroup.com/articles/clickable-elements/).

### Status after the December 2026 pass

Applied on branch `feat/anti-slop-pass`:

- Removed: the section kickers and numbers (including the OdemLab aside label), the capability numbers, the education and stack indices, the italic hero word, the scroll and stagger reveals, the `.rise` card stagger, the capability and job card containers, seven of the eight colored left borders (the contact status stays), the language and tech-list dots, the portrait shimmer, and every arrow except the hero CTA and the dialog/lightbox next-previous controls.
- Kept on purpose: the warm palette with Newsreader, Inter and JetBrains Mono, the availability eyebrow and status dots, the contact left border, and the project cards.
- Character restored through type, not chrome: a 56px gold section rule, a larger hero and H2 scale, more space under headings, and the hero availability line as plain mono text instead of a bordered pill.
- The pass also exposed a real contrast bug the hidden sections had masked: the 8px capability spec text ran at 2.4 to 4.0:1. It now uses `--muted` and passes WCAG AA.
- Verified: `npm run build`, `npm run lint`, and the full Chromium Playwright suite (155 tests, including axe in both themes and a guard that the removed chrome stays removed).
