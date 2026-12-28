# Portfolio design system

This is the working source of truth for the visual and interaction layer. It documents what exists today, not an aspirational system. Update it when a token or rule changes.

## Principles

- Editorial dossier, not a SaaS landing page: serif display type, mono metadata, hairline rules, restrained color.
- The work is the proof. Decoration stays quiet; the ProcureFlow evidence and case-study copy carry the page.
- One accent family (gold/rust) plus a muted sage for availability/success. No gradients used as decoration, no glassmorphism, no floating card shadows.
- Accessibility is part of the system: focus, reduced motion, contrast and touch sizing are not optional polish.
- Anti-slop audit (end of this document): removing a pattern never ships without a replacement. The full strip-out in PR #82 was merged then reverted (`01ec8ca`) because the page went plain; PR #83 kept only the contrast fix and the shimmer removal.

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
- Contrast is measured after animations settle. Reveal transitions must not be used as evidence of final contrast.

## Typography

- **Display:** Newsreader, 500, tight leading (`1.06` hero, `1.1` section headings). The hero headline is set in one voice; no single word is italicised or recoloured.
- **Body and UI:** Inter, 400/500/600, body `1.65`, small metadata `1.6`.
- **Hero standfirst:** roman Newsreader 400, `clamp(1.04rem, 1.5vw, 1.28rem)` at `1.44` (stepping down on short viewports), muted ink, capped at `46ch`, left-aligned at every width. It bridges the Newsreader H1 and the Inter body/UI as the one long serif passage; never italic, never justified.
- **Metadata:** JetBrains Mono, uppercase, `0.56`-`0.72rem`, letter-spacing `0.04`-`0.14em`.
- Reading prose in cards, dialogs and notes is **0.9rem / 14.4px** at `1.65`; captions and secondary metadata are `0.62`-`0.68rem`. Purely structural mono labels may be smaller.
- Headings use `text-wrap: balance`; paragraphs and list items use `text-wrap: pretty`.
- Long prose is justified from **720px** up with `hyphens: auto`, `text-align-last: left` and `text-justify: inter-word`. Below 720px it stays left-aligned: narrow justified columns create rivers and stretched gaps. Section decks are short standfirsts, not long prose, so they stay left-aligned at every width.
- Long prose is capped at **68ch**. Experience bullets include their 20px marker gutter inside that cap (`calc(68ch + 20px)`), and education descriptions are capped at 68ch directly. Static pages use a **760px** wrap so the text keeps a readable measure while meta blocks and screenshots can run wider.
- Fonts are self-hosted and preloaded, including the italic Newsreader face used above the fold. `font-display: optional` is deliberate: the page must not wait on a font.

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
- Durations: 0.2–0.6s for UI. Content is visible by default: no scroll-reveal entrances on sections or cards. Motion answers an action (hover, open, submit) or reports position (timeline fill).
- State changes have both ends: the project dialog, command palette and lightbox animate in (0.22–0.28s) and out (0.16s) while the backdrop fades, and the theme switch crossfades the whole palette through a same-document View Transition (0.22s). If an engine delays the transition's update callback, a 120ms fallback applies the theme and skips the crossfade so the switch never lags. A 160ms closing class keeps the dialog mounted for the exit before `close()` runs; CSS-only exit is not used because Firefox and WebKit do not support `overlay` transitions on `<dialog>`.
- Confirmation is one-shot, never an infinite pulse: the copy-email button gets `.is-confirmed` with a single 0.5s ring pulse, and the contact success check pops once after its stroke draw. The theme toggle stacks sun and moon layers and blur-crossfades them (opacity, scale, 3px blur) over the same 0.22s window; a `theme-icon` View Transition name lets the old/new snapshots carry the blur crossfade, with CSS transitions covering engines without View Transitions. Reduced motion removes all of these and switches instantly.
- Expanding the same element is preferred to opening a new surface: capability details animate `grid-template-rows` from `0fr` to `1fr` in place, and case notes/other work stay native `<details>`. Masked text reveals, scroll-triggered choreography and draggable rubber-band physics are not added; they would either hide content on arrival or fight touch scrolling.
- `@media (prefers-reduced-motion: reduce)` must reset transforms, not just remove animations. The dock’s resting transform is `translateX(-50%)`, and it must remain on screen. It also removes the dialog/backdrop animations, the confirm pulses, the icon crossfade and the View Transition, so the theme switches and dialogs close immediately.
- No autoplaying media. The ProcureFlow demo is click-to-play with native controls when JavaScript is unavailable.

## Components

- **Section headings:** H2s name the topic (Selected work, Experience, Education, Core stack, About me, What I do); the statement sentence leads each sub instead of replacing the title, so mid-page landings and heading lists still say where they are. Contact keeps its invitation sentence as its H2, which already names the action. Every header is a hairline-topped `.section-head` whose deck layout is chosen from six variants to fit the section: **lead** (What I do, a roman Newsreader standfirst at up to `1.42rem` in a wide right column — never the body sans), **split** (Selected work, Newsreader italic deck flush right at 22rem), **inline** (Experience and About me, italic deck on the title baseline, stacking under the title on phones), **stack** (Education, italic deck under the title), **aside** (Core stack, italic Newsreader deck flush right at 20rem) and **statement** (Contact, sans deck under the sentence title with the emphasised role in ink weight 600). The three column variants sit baseline-aligned from 900px and stack left-aligned below that; no deck is ever justified. Every section's content starts 32px below its header (24px at 640px and below) from one shared screen-only rule, so the work grid, timelines, ledgers, capability rows and contact brief share the same rhythm; secondary gaps inside a section (the contact form card, other projects) keep their own spacing. Stacked ledger rows (Education, Core stack) align their left edge with the section heading below 1024px, and the stack header row shares the layer grid's column edges. Job titles and Education row titles share one Newsreader `1.4rem` / weight 500 scale (`1.25rem` below 1024px), with their body copy capped at the 68ch prose measure.
- **Hero:** one-voice Newsreader H1 naming the technology ("I build Java backends and the screens that use them."), at a larger measure only on tall desktop viewports (`min-height:821px`); the short-laptop rule still wins below that so the dock keeps its clearance. Availability line is plain mono text with a still sage dot. The lede keeps the name in its first sentence, then evidence; it is set as a roman Newsreader standfirst at up to `1.28rem` (never Inter, never italic), stays left-aligned at `46ch` (never justified), and steps down on short viewports to keep the dock clearance. Current-build/focus lines sit in a ledger strip (hairlines top and bottom, seal at the left), not a card, and carry facts the eyebrow does not repeat. One filled primary CTA; the secondary action ("Discuss a PFE") is a quiet text link (`.hero-text-link`, 44px) to the contact section, while the direct `mailto:` line below stays as its own channel. Portrait is a square archive-plate crop (`--r` corners, gold border) inside one square frame, no glow or blur; image state is a single `loading|loaded|error` union, `sizes` matches the rendered portrait widths, and the section is labelled by its H1. The cover reserves the dock band: desktop keeps 100px bottom padding, tightens dossier spacing up to 900px tall and hides the ledger plate at 700px tall or shorter; the contact strip hugs its channels instead of spanning the column. Below 960px the stacked tablet portrait is sized from the height left above the dock (`--hero-p`, hidden when the frame would drop below 160px), and on portrait phones the eyebrow, CTAs and contact share the headline's left edge while the portrait stays centered.
- **Dock:** fixed bottom, a flat opaque `--card` bar with a 1px hairline, no backdrop blur and no lift; 42px controls on desktop, 32px at 320px wide. It is navigation, not a toolbar; it must not cover the hero contact strip.
- **Top pills:** command palette trigger, language, theme and CV. Live inside a `<header>` landmark. The palette trigger is a 44px `.iconbtn.palette-trigger` (not `.iconbtn-glass`, so the theme-toggle locator stays unambiguous) with a search glyph and a device-aware shortcut hint (`Ctrl K`, or `⌘K` on Apple platforms). The hint appears only on fine pointers at ≥641px; the button's accessible name includes the shortcut, and its visible label never mentions light/dark.
- **Command palette:** native `<dialog>` portalled to `body`, labelled by `t.palette.label`, opened from the header trigger or `Ctrl/Meta+K` (ignored while another dialog is open or from text fields). Device-aware hint comes from `isApplePlatform()` in `src/lib/platform.ts`. A combobox search input filters four groups — Sections, Projects, Actions, CV files — against normalised (accent-insensitive) labels, keywords, project stack/tags and file names. Group heads are plain mono labels, rows are hairline ledger lines with label and mono meta (no boxes or pills), and the active row is marked by the gold rule/gutter via `aria-selected`. Keyboard: arrows, Home/End, Enter, Escape, Tab wraps between input and close. Choosing a section or project closes the palette first, then applies the hash (same-hash sections scroll directly; same-hash `#case-*` dispatches `hashchange` so Work reopens the case). Copy email confirms in place and announces via a polite status region; language and theme actions apply immediately and close. Backdrop click and Escape close through the shared 160ms exit; focus returns to the opener and scroll lock/body class cleanup mirror the project dialog. Action items are data-driven (`hash` / `href` / `action`) so selection logic lives in one `activate()` path; CV and external rows stay native anchors (download/new tab).
- **Copy helper:** `src/lib/clipboard.ts` wraps `navigator.clipboard.writeText` with a selection-based fallback for non-secure or dialog contexts; the contact copy button and palette email action share it.
- **Project card:** one thumbnail carousel, role, description, optional delivered scope, engineering notes, tags, explore action. Screenshots sit on a flat folio ground with no blurred bleed behind them. The featured card is the first flagship. Card treatments follow the uniqueness ledger below: dark carousel platters and caption slab, folio corner year tab, unboxed keyword index line, rule-led engineering label, rotating plus disclosure and extending-rule explore cue.
- **What I do:** the section H2 names the topic ("What I do", matching the dock); the statement sentence ("Backend work, and the screens that use it.") leads the sub instead of replacing the title. Four capability rows separated by hairlines (a 132px mono spec ledger column: each term sits in a hairline-ruled cell with a small accent diamond in the left gutter and the label right-aligned against a full-height hairline rail; then a serif title, a description capped at 64ch, and one action line carrying the proof link before the quiet mono details toggle; no box). Opening details expands in place below that line, so neither control moves. Below 640px the rail collapses, the diamonds drop out, and the spec terms run inline with slash separators; both controls keep 44px targets. The spec is stamped mono ledger type with no icon tile. The fifth entry is the wide OdemLab card, kept boxed as the one loud block: on desktop its spec ledger (gold diamonds, same ruled cells) sits in the same 132px ledger rail as the rows above, right-aligned against the same hairline, with the capability copy and visible engineering note in the middle and an OdemLab at-a-glance panel (italic serif labels, stacked label-over-value facts with hairlines, italic serif case-study cross-reference) right of a second hairline; the main title leads the hierarchy over the panel title. It stacks below 900px, so private team work is named without implying a public repository.
- **Project dialog:** native `<dialog>`, focus trap, Escape, scroll lock, focus return. Tab wraps inside the dialog and lightbox. Opening animates the panel in (0.28s) with a backdrop fade; closing adds `.is-closing` for a 0.16s panel/backdrop exit before `close()` runs, and reduced motion closes immediately. The lightbox shares the same entrance and exit. Header controls use the shared `UiIcon` set (square-cap 1.5 stroke chevrons and close) in the dialog, lightbox and thumbnail carousel; below 640px the title takes its own row and the project count stays visible beside the arrows, so the sequence controls keep their context.
- **Static case-study pages:** the meta grid spans a final odd item across both columns, so a five-item record never leaves an empty cell. Three screenshots use either a full-width lead image plus two halves, or a three-up portrait row; both collapse to one column below 640px. Notes share the 5% paper grain and reserve the scrollbar gutter; screenshots are wrapped in a button by `/work/shot.js` and open in a native `<dialog>` viewer with caption, count, previous/next, Escape, focus return and body scroll lock. The viewer keeps the 140ms exit and drops it under reduced motion.
- **Error and 404 states:** the React fallback is a `<main>` with automatic heading focus; both it and the 404 use a flat card-matched panel with a 2px gold top border, no shadow, and 100svh centering on mobile.
- **Image states:** loading is a silent skeleton with no layout shift and reduced-motion-safe animation. Failures show a short label and a 44px retry, never an empty frame.
- **Buttons:** ink primary (`btn-gold`), hairline ghost. No sheen or glow. The small variant (`.btn-sm`, used by footer CV, card links and dialog actions) is `inline-flex` with a 44px minimum height at every width so compact actions still meet the touch target and centre their label.
- **Contact form:** floating labels, inline errors from the typed dictionary, Web3Forms or `mailto:` fallback.
- **About me:** body copy is capped at 60ch. The identity opens as a bookplate (56px seal, Newsreader name, italic role) over a hairline; the current note is ruled top and bottom with a 14×2px sage bar and italic serif label; interests run as an italic serif slash-separated line; languages are a ruled colophon column (top and bottom rules, no panel box) marked by 2×12px gold marginal ticks. From 640px up the languages column is an explicit `18rem` rail (`min-width: 0`) beside the main column and stacks full-width below, so the rail width is identical in EN and FR.
- **Footer:** the link navigation uses two tracks through tablet; at 640px and below the brand spans both tracks while the three link columns sit in the two-track grid. From 1024px it becomes the four-column ledger (brand `1.4fr` plus three link columns). Column heads are ruled index tabs, links underline in gold on hover, and social icons are flat `--bg2` tiles kept at 44×44px.

## Project data

`src/i18n-data.ts` exports:

- `PROJECT_IDS` — stable order: `odemlab`, `procure`, `med`, `fit`, `campus`, `sum`, `iot`.
- `PROJECT_CONFIG` — one registry entry per ID: `{ id, anchor, caseSlug, featured }`. `anchor` is the public DOM id suffix (`#work-medical`, `#work-fittrack`, `#work-summarizer` predate the short IDs and stay stable); `caseSlug` is the dialog URL (`#case-procureflow` for `procure`). Flagship and other lists are derived from `featured`, never hand-maintained.
- `PROJECT_TAGS`, `PROJECT_THUMBS`, `PROJECT_GALLERIES` — records keyed by those IDs, not positional arrays.
- Copy lives in `t.work.projects`, a `Record<ProjectId, ProjectT>` keyed by the same IDs. Reordering `PROJECT_IDS` changes display order only; copy stays attached to its project. Smart Campus is the canary in `e2e/navigation.spec.ts` for card metadata.

The card receives its thumb, tags and gallery from the ID. Do not reintroduce `PROJECT_TAGS[i]` indexing or parallel index arrays (`FLAGSHIP_INDICES`, `cardIds`, `caseSlugs`): add a field to `PROJECT_CONFIG` instead.

## Content surfaces

One fact often appears in several places:

- `src/i18n-data.ts` for the React app.
- `index.html` and `scripts/fr-fallback.html` for no-JS.
- `public/work/*/index.html` for static case studies.
- `public/portfolio.json` and `public/llms.txt` for machine-readable data.
- `README.md` for the repository.

When a release fact changes, update all of them and run the raw-HTML SEO test. The ProcureFlow status is the current example: v0.1.0 is the tagged, unsigned release candidate (29 November 2026), main runs Java 25 LTS and Spring Boot 4.1.3 with post-tag hardening, and no newer candidate or tag exists.

## Print dossier

The main page and the static case studies share one paper language: white stock, dark ink, a gold-brown accent (`#5A4020`), hairlines instead of fills, and no screen chrome.

- `@page` sets A4 with 14mm side margins and a 16mm bottom margin. `src/index.css` keeps the print block at the end of the file so it overrides the responsive screen rules above it.
- Print remaps the dark and light tokens to the same light paper palette, so a dark-theme visit prints readable ink. Screen-only layers are removed: folio grid, frame, grain, progress, dock, top pills, skip link, custom cursors, dialogs (including the command palette), lightboxes, carousel controls, form, copy buttons and footer.
- A print-only masthead (`PrintMasthead.tsx`) replaces the floating header with the name, role, availability and contact channels. The hero becomes a compact cover with the full lede and portrait; it is hidden on screen and revealed only in print.
- All disclosures open for paper. The print handler opens every `#work details` (case notes and other work) and the capability details render expanded with the toggles hidden. Tag overflow is expanded per card and restored when the print media query ends. Images switch to eager loading during print so lazy screenshots do not print blank.
- Project cards become two-column ledger rows with the screenshot at left and text at right; the canonical case-study URL is printed under each card and under each other-work row. The URL follows the active locale (`/fr/work/...`).
- Timeline rails, icons, mobile stacking and grid gaps are flattened into simple ruled rows; the screen vocabulary (rule-led labels, ruled keyword lines, italic serif dates and cross-references, the ruled colophon language column) carries onto paper without boxed chips. Break rules keep headings with their following content, avoid splitting cards and rows, and leave A4 pagination bounded (6 pages in the current EN Chromium check).
- The static notes keep their existing print remap in `public/work/note.css`; the main-page rules mirror that palette and typography.

## Accessibility contract

- Skip link, one `<main>`, labelled navigation landmarks, sequential headings.
- Visible `:focus-visible` outline: 2px `--gold`, 3px offset.
- Minimum target 24×24 CSS px; primary controls aim for 44px, and buttons (including `.btn-sm`), footer links and header controls keep a 44px touch height. Dock controls at 320px are intentionally compact and documented.
- Disabled controls use reduced opacity and `cursor: not-allowed`; pressed controls get an opacity or 1px press state. Static case studies and the 404 also carry active and reduced-motion rules.
- Dialog, command palette and lightbox: initial focus, Tab wrap, Escape, focus return, body scroll lock. The palette uses `role="combobox"` on the input with `aria-expanded`, `aria-controls`, `aria-activedescendant`, a labelled `role="listbox"` with `role="group"`/`role="option"` rows, `aria-keyshortcuts` on the trigger and a polite live region for result counts and copy confirmation.
- Reduced motion: no entrance transforms left behind, no shimmer or spinner animation.
- Custom cursors only on fine pointers and only when reduced motion is not requested.

## Hosting constraints

- GitHub Pages serves static files and cannot set response headers. The homepage uses a meta CSP; the static notes carry a meta CSP too. Do not describe `http-equiv` as equivalent to a server header.
- Referrer policy is declared with `<meta name="referrer">`, the only supported form. `Permissions-Policy` and `X-Content-Type-Options` cannot be set from meta elements, so they are absent rather than declared ineffectively; only a real header (CDN or proxy in front of Pages) can add them.
- GoatCounter is loaded after first paint. It records page views and event counts; the site does not send custom `meta` values because the current script ignores them.

## Uniqueness pass (25 December 2026)

The shared identity does not change: tokens, Newsreader / Inter / JetBrains Mono, hairline rules, the gold/rust family with sage reserved for status, `--r` corners, flat surfaces, the motion rules and the print dossier. What changes is the treatment of repeated motifs: every repeated element gets one section-appropriate form instead of sharing one chip, box or dot recipe. No two surfaces reuse the same container, marker or disclosure treatment.

### Treatments ledger

- **Carousel controls (Work):** dark archival platters (`#14110e`, light ink, gold hover) sitting on the plate; the caption is a bottom-left dark slab (`--r` on its inner corner, no pill border); sequence marks are 2px ledges with the active one wide in gold.
- **Plate tabs and labels:** year sits in a folio corner tab attached to the card edge; the featured label is a plain gold square plus spaced mono; the role label is sans uppercase; dialogue labels stay mono gold; the engineering label is led by a 14px gold rule; the result label stays plain mono.
- **Keyword lines:** card keywords are an unboxed mono index line with 9px hairline ticks; job keywords are a ruled strip with vertical hairline dividers; core-stack entries are plain mono catalogue items; stack counts are plain mono numerals.
- **Problem and stack:** the dialog opens with a labelled `.pd-problem` paragraph over a hairline, before the case facts; its stack is a two-column ledger table (`Area | Tools and methods`) with mono gold row heads and hairline rows, never chips. Static notes mirror it with a `Problem` section and a `.stack-table`, replacing the flat `Stack` meta row and `ul.stack` chips. Card tags stay compact index lines.
- **Disclosures:** case notes rotate `+` to a close cross; other work fills a 9px outlined square; the CV secondary menu rotates an outline square into a diamond; capability details expand in place with a chevron that turns 180°.
- **Rules and insets:** the engineering highlight is a top/bottom-haired inset with a rule-led label; dialog case facts sit on top/bottom hairlines; dialog notes are a two-column ruled split with a divider on the second column; "choose differently" items use outlined squares while decisions keep dashes.
- **Text actions and links:** explore is a short rule that extends on hover; dialog links are underlined gold text; footer links underline in gold on hover; stack cross-references and capability aside links are italic serif; the copy action is underlined mono text with the one-shot confirm ring.
- **Command palette:** a flat paper-cut panel over a dimmed backdrop, no rounded cards or pill inputs; search sits on a hairline with a square-cap glyph, results are a ruled ledger with plain mono group heads and mono meta aligned right, and the active row is marked by a gold leading rule rather than a filled chip. Footer key hints are bare mono `kbd` caps, hidden on coarse pointers.
- **What I do:** spec blocks are ruled mono ledger entries, not boxed tiles: a 5px accent diamond in the left gutter, the label right-aligned, and a soft hairline under each cell; hovering or focusing a card lifts its labels to ink. The wide OdemLab spec uses the same cells with gold diamonds; aside kickers and note labels are italic serif; aside facts stack label over value with a hairline per row. Date ranges use hyphens, never en or em dashes.
- **Experience and Education:** datelines carry an 18px gold lead rule and "latest" is an italic serif note; timeline nodes are hollow squares that fill on hover; education dates are italic serif marginalia, the level is plain mono and the school is an italic colophon note.
- **About me:** 56px bookplate seal over a ruled identity line; the current note is ruled top and bottom with a 14×2px sage bar and italic serif label; interests are italic serif separated by slashes; languages are a ruled colophon column with 2×12px gold marginal ticks.
- **Contact and footer:** `.contact-brief` keeps the single semantic sage left stripe, marked by a hollow sage ring, with serif fact values across four rows (Period, Roles, Location, Reply): four columns on desktop, two at ≤900px, one at ≤640px, four in print; channel glyphs sit bare beside the address; location is a 6px sage square; footer social icons are flat `--bg2` tiles; column heads are ruled index tabs. Direct email links prefill the locale subject (`mailtoHref`): EN `PFE 2027 internship enquiry`, FR `Demande de stage PFE 2027`.
- **Status markers:** the hero availability dot remains the one solid round sage dot; the contact brief uses a hollow ring, the about note a sage bar, the location a square, timeline nodes hollow squares that fill, tech entries rotated diamonds and languages marginal ticks. Nothing pulses except the one-shot confirm ring.
- **Print:** the print block mirrors these treatments (rule-led labels, ruled keyword lines, serif dates, colophon language column, `.stack-table` parity, four-column contact brief, no chips) and does not reintroduce the boxes removed on screen. It remains the last block in `src/index.css`, and `public/work/note.css` keeps its own print block last.

### Case-study framing and contact brief (25 December 2026)

- **Problem:** every project has one explicit Problem/Problème paragraph, kept distinct from Context. In the dialog it is a labelled `.pd-problem` block between the description and `.pd-case`; on static notes it is an `<h2>Problem</h2>` section after Context (at the top of `main` for ProcureFlow and the engineering-gaps note, before Selected screens for OdemLab).
- **Technology stack:** the dialog `.pd-tags` comma-run is replaced by `.pd-stack`, a grouped `Area | Tools and methods` table (`aria-labelledby` on the label). Static notes use the same two-column `.stack-table`; the flat `Stack` meta row is removed and OdemLab's `ul.stack` chips become rows. `PROJECT_TAGS` stays unchanged for project cards.
- **Contact brief and direct email:** the brief adds Period as its first row (`Feb-Jun 2027` / `Fév.-juin 2027`). Every direct email link (hero, contact, footer, error fallback, static notes, noscript fallbacks) carries the encoded locale subject through `mailtoHref(subject)`.

## Anti-slop audit (re-checked 20 December 2026)

Audit baseline: `5fabccf` (20 December 2026), the commit the findings below describe. Checked paths: `src/`, `index.html`, `scripts/fr-fallback.html`, `public/work/` and `src/index.css`. This re-check replaces the December audit removed by the PR #82 revert; counts below are from that baseline. "Found" means it existed at `5fabccf`. The earlier full removal (`fc191c8`, PR #82) was reverted because everything was stripped at once and the page felt plain. Only two fixes survived: the `.cap-spec` contrast fix and the portrait shimmer removal (PR #83).

### Implementation status

Implemented in eight phases matching the elimination list below. Phases 1 to 5 (headline voice `900343c`, kickers and numbers `c9ce1db`, middle dots `436cfab`, arrows `b04243e`, left borders `be4d61d`) landed directly on `main` before the PR-only rule; phases 6 (scroll fades), 7 (capability and job flattening) and 8 (hero capsule) landed on `feat/anti-slop-phases` through a PR. The findings table describes the pre-implementation state at `5fabccf`; "Keep" verdicts remain in force.

### The cluster matters more than any single item

Measured research treats these as a set, not isolated tastes. Lookjar counted 65 generated sites and 254 real homepages: a serif headline on cream or black with one word set apart appears on 2 of 254 real pages, and no real page combined serif, cream and an italic word, while three second-order habits together read as generated. This page currently carries five second-order habits at once: warm cream in the light theme (`--bg #F7F4ED`, near-black `#161310` in dark), a serif display face, one italic gold word in the H1, monospace labels everywhere, and middle-dot meta strings. Anthropic's own `frontend-design` guidance names the same cluster (cream near `#F4F1EA` plus high-contrast serif plus warm accent; tracked-out eyebrows; middle-dot meta; arrows on links; numbered markers; fade-and-slide entrances on each section). The fix is to drop the chrome around the identity, not the identity: removing eyebrows, numbers, the italic word and prose middle dots brings the count back to serif plus ground, which real sites do carry.

### Guardrail: never trade slop for plain

- Every removal below ships with a replacement (space, hairline, type scale, real data, texture). No bare deletion.
- Personality carriers stay untouched by this audit: the folio grid, frame and 5% grain, Newsreader, the gold/rust restraint, `SealMark`, the hero plate rows, the timeline fill tied to scroll position, justified prose from 720px, the asymmetric featured-card grid, and the portrait.
- Human markers already present (keep them): a named idea the page follows (backend and the screen that uses it), real sourced numbers, one constraint held on every block (flat hairlines, `--r` corners, one accent family), a brand element reused with restraint (`SealMark`), and careful details nobody asked for (plate rows, timeline fill).
- Spend boldness in one place (Anthropic): the featured ProcureFlow card and the wide OdemLab card are the two allowed loud blocks; everything flattened elsewhere pays for them.
- Change one surface at a time and look at desktop plus mobile screenshots before and after. One big-bang pass is exactly what PR #82 did wrong.

### Findings

Verdicts: **Change** means worth changing, with the replacement named. **Keep** means not worth changing; the reason is the point.

| Pattern | Found | Where on `main` today | Verdict | Human replacement |
|---|---|---|---|---|
| Arrows on every button | Yes, 13 | Hero CTA 1; Work explore/other 3; WhatIDo proof + aside 2; Contact submit 1; ProjectDialog 5; Lightbox next 1. None in static pages | Change, partly | Keep the arrow on the hero primary CTA, on dialog next/previous, and on links that leave the site (GitHub). Remove the rest; buttons keep their fill/border and links keep gold plus hover, which carry clickability (NN/g: arrows are the weakest cue, use sparingly) |
| Little dots between words | Yes, 46 in `i18n-data.ts` (EN/FR paired strings), 38 in the ProcureFlow and OdemLab notes | `cardRole`, `kind`, `when` fields, hero avail line, brief line, static meta lines | Change, partly | Commas or a new meta line in prose and card roles. Keep `·` only for parallel one-line facts (a date plus a place, the avail window). Mark decorative separators `aria-hidden`: a screen reader should hear a comma or a pause, not "dot" |
| Overusing eyebrows | Yes, 9+ | A `kicker` above all 7 sections via `Section.tsx`, the hero eyebrow, the OdemLab aside kicker, dialog labels, plus `sf-kicker` in both fallbacks and a kicker on case-study pages | Change | Drop the per-section kickers; the H2 already says it, and repeated labels stop separating anything. Separate sections with the existing vertical rhythm and hairline. Keep the hero availability fact as plain text (see pills row) |
| Beam or cream backgrounds | No beam. Cream yes, light theme only | `--bg #F7F4ED`; dark ground is `#161310`. Behind the hero sits the monochrome folio grid, vignette and grain, no coloured beam or orb | Keep | The cream is a documented paper choice, not a gradient wash. Swapping it for another fashionable ground just moves the trap; removing the chrome around it is what breaks the cluster |
| One italic word in the headline | Yes | `titleEm` ("the screen" / "l'écran") rendered italic and gold in the H1 (`.hero-title-em`) | Change | Set the sentence in one voice: merge `titleA`/`titleEm`/`titleB` into one string in both locales and delete the `<em>`. If emphasis is truly needed, break the line or reorder so the key idea comes first. Italic stays available for small asides |
| Sparkle icons | No | No sparkle glyphs, no Lucide set. Icons are custom line motifs, tech brand marks, `SealMark`, and mono spec text | Keep (absent) | Rule: no decorative glyphs. The mono spec boxes in WhatIDo are the nearest neighbour and are handled in the cards row |
| Everything in a card | Partly | 7 project cards; 5 capability cards in a uniform 2-column grid; 4 job cards boxed on the timeline. Education and stack are already ledger rows | Change, partly | Keep project cards: each project is a separate object with screenshots, and the featured card already breaks the uniformity. Flatten capability cards into editorial rows (spec as a mono ledger column, no box, no number, no top gradient bar) and flatten job cards onto the timeline rail. Keep the wide OdemLab card boxed as the one loud block |
| The word "quiet" | No (rendered copy) | Only this document's Principles line. Zero hits in `src/` copy | Keep (absent) | Nothing to do. If it ever enters visible copy as a mood word, cut it then |
| Numbered sections | Yes | `sec-num` 01 to 07 on every section; `cap-num` 01 to 05; education row indices 01/02; stack indices | Change | Remove all of them. Numbers belong to a real sequence the reader follows (Anthropic, MDN counters on `<ol>`); these sections can be shuffled without loss, so the numbers are decoration. Dates and titles already carry order where it matters |
| Pulsing green dots | No pulse | Seven static dots (`.hero-eyebrow-dot`, `.contact-brief-dot`, `.direct-loc-dot`, `.about-current-dot`, `.lang-dot`, `.tech-item-dot`, `.job-marker-dot`). The only infinite animations are the skeleton waves | Keep with a guardrail | Nothing pulses, so WCAG 2.2.2 is not triggered. Keep the one availability dot only if it stays still next to factual text; list-marker dots can go when the cards are flattened, but are not worth a standalone pass. Never add `animate-pulse`/`ping` to a dot that carries no live data |
| Blurry glows behind the hero | No | No glow or blurred orb behind the hero. Cards, carousels and the dock are flat: no blurred screenshot bleed behind thumbnails and no frosted dock (`backdrop-filter`). Blur remains only as functional dimming in dialog, command-palette and lightbox backdrops and the media-error overlay, plus the theme icon's motion crossfade | Keep | Dialog/palette/lightbox backdrop blur is functional dimming, keep it. Do not reintroduce thumbnail bleed, frosted bars or decorative blur |
| Instrument Serif | No | Display face is Newsreader (self-hosted, `font-display: optional`) | Keep | Do not swap serif brands. Fraunces, Instrument Serif and Newsreader are the same cluster move; the tell is the combination with cream, italic word, mono labels and dots, handled above |
| Colored left borders | Yes, 8 | `.result`, `.engineering-highlight`, `.pd-differently`, `.edu-row`, `.contact-brief` (sage), `.stack-layer`, `.about-current` (sage), `.about-langs` | Change | Keep at most one semantic case: `.contact-brief`, where sage means status. Replace the rest with a plain hairline or a mono label. Education and stack rows keep their bottom hairline and lose the side stripe |
| Three icon cards in a row | Not literally | Capability grid is 5 cards in 2 columns plus one wide card, each headed by a mono spec box (`DB/API/UI`, `REQ/APR/BUD`) and a number | Change (with cards row) | Same fix as everything-in-a-card: the spec text becomes a ledger column in an editorial row, not a boxed pseudo-icon. No row of three identical icon cards is introduced in the process |
| Pills above the headline | Partly | Top pills are functional header controls (command search, language, theme, CV), not an announcement. But `.hero-eyebrow` is a bordered capsule directly above the H1, carrying a real fact (PFE 2027, place, work mode) | Change the capsule, keep the fact and the controls | Remove the border/padding from `.hero-eyebrow` so it reads as a plain mono line, not a "New" pill. The text earns its place because it says something a date would say; a vague "Open to opportunities" pill would not. TopPills stay exactly where they are |
| The word "real" | Yes, 2 EN + 2 FR | "tests that catch real failures", "where the real decisions live" | Keep | Concrete here, not filler. Two uses in the whole page is below any repetition problem |
| Made-up stats | No invented numbers | Every figure is sourced in place: ProcureFlow counts carry dates and commit (`70d5e50`), coverage names its JaCoCo artifact, 52 DTOs name the CI check | Keep, with a rule | Rule stands: no number without its source or date in the same sentence or a linked note. Minor debt: the WhatIDo detail line for testing repeats 248/150 without the date; date it if that line is touched |
| Two-word sentences | No | Shortest subs are full sentences ("The short version." is three words and a complete lead-in); the short mobile lede uses complete sentences | Keep (absent) | Rule: no fragment headlines pretending to be sentences. Section titles as fragments are normal headings, not a pattern to fix |
| Sections fading on scroll | Yes, every section | `.reveal`, `.reveal-left/right/scale`, `.stagger-item` from `useReveal`/`useStaggerReveal` in `Section.tsx`, plus staggered `.rise` on work cards | Change | Delete the per-section entrances so content is visible by default (no hidden text for scanners, find-in-page, failed JS, or LCP measurement). Keep motion that answers an action: hover, dialog open, thumbnail crossfade, and the timeline fill, which reports scroll position instead of decorating arrival |
| Dithering | No dithered gradients | Gradients used are flat tints and fades for image legibility. A 5% `feTurbulence` grain overlay (`.grain`) does exist | Keep | Name it honestly: this is paper grain, the same noise technique described in the research as breaking gradient banding. At 5% it is texture, not a dithered gradient, and it is one of the carriers that stops the page going plain. Keep it |

### How to eliminate the "Change" items

Order matters: cheap, high-signal removals first, structural flattening last. Each step keeps e2e green; run `npm run build`, `npm run lint` and the Playwright suite after each surface.

1. **Headline word (one file pair).** `Hero.tsx`: drop the `<em className="hero-title-em">`. `i18n-data.ts` EN+FR: merge `titleA`/`titleEm`/`titleB` into the single sentence. Delete `.hero-title-em` from `index.css`. Headline text is unchanged in meaning, only the colour/italic spotlight goes.
2. **Section kickers and numbers.** `Section.tsx`: stop rendering `.sec-num` and `.kicker`, drop the `num`/`kicker` props from all seven call sites. Remove the now-unused `kicker` fields from the typed dictionary in both locales together (the FR-leak test guards this). Mirror in `index.html`, `scripts/fr-fallback.html` and the case-study `.kicker` lines. Separation comes from existing space and hairlines, which already exist in `.sec-head`.
3. **Middle dots in prose.** `i18n-data.ts`: rewrite `cardRole` and `kind` strings with commas ("Backend modules, web, order flow") or split meta into its own line; keep the avail, `when` and tag-date lines as parallel facts. In `public/work/` notes, replace `Case study · ProcureFlow` style lines with the existing labelled meta grid, which already carries the facts. Add `aria-hidden` to any separator span that remains.
4. **Arrows.** Remove the `&rarr;` spans in `Work.tsx` (explore, other-work), `WhatIDo.tsx` (proof, aside link), `Contact.tsx` (submit) and the in-page links in `ProjectDialog.tsx`. Keep: hero CTA, lightbox next, dialog next/previous project, and external links (GitHub) that leave the site. Afterwards verify every remaining text link still reads as clickable by colour, border or underline-on-hover; buttons need no arrow at all.
5. **Colored left borders.** One CSS pass in `src/index.css`: `.result` loses the stripe (keep the text), `.engineering-highlight` and `.pd-differently` keep their full hairline only, `.edu-row` and `.stack-layer` lose `border-left` and keep the bottom hairline, `.about-langs` becomes a plain bordered panel, `.about-current` becomes a plain row. `.contact-brief` keeps its sage stripe as the single status use. Also delete the `.cap-card::before` top gradient bar in the same pass.
6. **Scroll fades.** `Section.tsx`: remove `useReveal`/`useStaggerReveal` and the variant classes. `hooks.ts`: delete both hooks. `index.css`: delete `.reveal*`, `.stagger-item`, `.stagger-in` rules and the reveal-specific reduced-motion leftovers, keeping the global reduced-motion resets. Drop the staggered `.rise` delay on work cards. Do not touch `pd-in`, `.thumb-in`, hover transitions or the timeline fill: those answer an action or report position.
7. **Capability and job flattening (structural, last).** `WhatIDo.tsx`: render the four normal capabilities as rows separated by hairlines, with the spec (`DB/API/UI` etc.) as a mono text column, title, description, details toggle and proof link intact. Keep the wide OdemLab card as is, minus its number and top bar. `Experience.tsx`: drop the `.job-card` box and padding background, keep the timeline rail, marker dot and fill; points stay as the list. Education/stack indices from step 2 logic go in the same pass.
8. **Hero capsule.** `.hero-eyebrow`: remove border and padding, keep mono size and the static dot. The line then reads as information, not a badge.

### Rules that keep the page human

- Decoration must carry meaning: one status dot, one accent per block.
- Prefer a hairline and a label over a colored callout, a card or a badge.
- No entrance choreography on the content the reader came for; motion belongs to feedback (hover, open, submit) or to reporting (timeline fill).
- If a number appears, name its source. If a word is emphasised, the sentence must work without the emphasis.
- Deleting a pattern is never the finished step: name what replaces its spacing, grouping or texture in the same commit, and check the screenshot still has a pulse. A clean page and a plain page are different things; PR #82 produced the second.

### Sources

- Anthropic, `frontend-design` skill: names the cream/serif/accent cluster, accenting a single headline word, all-caps labels, numbered markers for non-sequences, per-section fade-and-slide entrances, template chrome (eyebrows, middle-dot meta, arrows on links, mono labels) and the SaaS-card kit; prescribes spending boldness in one place. https://github.com/anthropics/skills/blob/main/skills/frontend-design/SKILL.md
- Lookjar, "Why your website looks AI generated: 65 sites measured" (65 Lovable/v0 sites counted, 254 real homepages measured): spaced capitals on 65%, one coloured headline word on 54%, fade-in on every block and pill above the headline among layout habits; second-order threshold of three (cream, fashionable serif, italic word, mono labels, middle dots); human markers are a named idea, real data, one held constraint, a brand element, and a careful detail. https://lookjar.com/resources/website-looks-ai-generated
- Nielsen Norman Group, "Beyond Blue Links: Making Clickable Elements Recognizable": an arrow is the least favourable clickability cue and should be used sparingly; borders, colour and consistency carry clickability instead. https://www.nngroup.com/articles/clickable-elements/
- Anti Web Slop, eyebrow labels: one label is a choice, three or more almost never appear on careful sites (35 of 63 sloppiest vs 3 of 167 most careful in their 509-site study); delete labels that echo the heading, keep at most one that carries a fact, use `<hgroup>`/`<ol>` counters where structure is real. https://antiwebslop.com/en/blog/uppercase-eyebrow-labels
- Anti Web Slop, scroll fades: content starts at `opacity: 0` and readers wait; keep the one entrance that earns it, visible by default otherwise; WCAG 2.3.3 covers interaction-triggered motion. https://antiwebslop.com/en/blog/remove-scroll-fade-in-animations
- Anti Web Slop, template hero and pulsing dot: a pill above the headline plus an endless pulse is the repeated generated hero; a still dot beside factual text is acceptable, a pulse wired to nothing is not; WCAG 2.2.2 (Pause, Stop, Hide) applies to auto-starting motion over five seconds. https://antiwebslop.com/en/blog/remove-pulsing-green-dot and https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html
