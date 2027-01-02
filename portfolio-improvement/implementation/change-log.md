# Implementation change log

## Content and crawlability

- Semantic static summary added inside the React root for non-JS clients and crawlers.
- Raw-HTML SEO regression test added.
- Mobile portrait view leads with the availability pill, then the portrait card and copy.
- Mobile portrait keeps the first screen to the pitch and CTAs; the proof strip and identity plate stay on tablet/desktop, and very short/narrow screens drop the secondary contact strip.
- Short laptops stack the contact channels on the left so the centered dock never covers them.
- Mobile title scale is smoothed between 421px and 640px instead of jumping at the breakpoint.
- The project carousel test now triggers the control directly, removing the intermittent Firefox click miss.
- Axe-core serious/critical audit added to the accessibility spec, covering light, dark and the open CV menu.
- Label-in-name fixes for language buttons, project filters and CV menu links.
- README quality gates now document the clean axe baseline and both Lighthouse profiles (100 unthrottled, 89 mobile throttled).
- Hero, title, description, JSON-LD and OG image repositioned around Java / Spring Boot.
- PFE spelled out as final-year engineering internship.
- Metadata and sitemap dates refreshed.

## CV synchronization

- Final Full-Stack EN/FR CVs integrated.
- Final QA Automation EN/FR CVs integrated.
- Header CV menu exposes all four downloads alongside the language and theme controls.
- Hero header controls no longer overlap the availability pill; the eyebrow ends before the right-hand cluster.
- Hero spacing rhythm increased between eyebrow, title, lede, plate, CTAs, proof strip and contact strip.
- Back-to-top appears only on an actual upward scroll, not on duplicate same-position scroll events.
- Footer exposes language-matched Full-Stack and QA CV links.
- Static fallback exposes all four CV links.

## Project integrity

- OdemLab explicitly separates product context from personal backend/web work.
- Unverified volume metrics and payment/AI personal claims removed.
- FitTrack, MediCare, Smart Campus and IoT descriptions aligned with the final CVs.
- Project dialogs now show role, architecture and, where verified, quality/testing evidence.
- Shareable case-study hashes and the full screenshot gallery remain.

## Machine-readable files

- `portfolio.json` updated with final roles, stacks and CV links.
- `llms.txt` rewritten from verified content.
- `sitemap.xml` date refreshed.
- OG image regenerated from the updated source HTML.

## Static fallback and contact

- Static fallback now carries availability, experience, education, one primary CV path and the QA CV behind a native `details` disclosure.
- Fallback core stack includes Flyway, GitHub Actions, JUnit 5 and Testcontainers.
- Meta description shortened to 136 characters.
- Phone removed from public HTML, `llms.txt` and `portfolio.json`; email, GitHub and LinkedIn remain.
- Raw-HTML test asserts the Zorium experience is present and the phone number is absent; SEO test caps the description at 160 characters.

## Internal consistency polish

- Branded bilingual 404, light/dark aware, no auto-redirect, 44px links.
- `llms.txt` adds the four internships, case-study links and site behaviour.
- `portfolio.json` adds the four internships, absolute case-study URLs and the ProcureFlow release.
- `sitemap.xml` lastmod refreshed.
- SEO spec now guards 404, `llms.txt` and `portfolio.json` inside the existing raw-HTML test, so the suite stays at 596 checks.

## Loading and failure states

- Shared `useImageStatus` hook: skeleton while loading, dossier fallback and cache-busted retry on error.
- Applied to Work carousels, project-dialog galleries and the full-screen lightbox; the hero portrait falls back to an AO monogram.
- Below-fold lazy sections now reserve space with a four-card skeleton instead of three generic lines.
- `aria-busy` on image containers, reduced-motion support, 44px retry buttons.
- Verified with delayed and aborted image/chunk requests at 390 and 1440 px.

## Humanization phase 1: less demo, more provenance

- Footer colophon replaces the React/Vite/Tailwind/test-count line: place, update date, no cookies, no tracking.
- Kept the magnetic cursor and its top-layer dialog cursor as the single signature interaction; no extra motion added.
- Project kind and role labels moved from mono uppercase to serif italic.
- No layout change.

## Humanization phase 2: a personal About

- Removed the principles list and the field-notes experiment.
- Rewrote About around the embedded-to-backend path, with concrete decisions instead of a generic "I enjoy building" paragraph.
- "Currently" now says "Currently shipping ProcureFlow".
- EN/FR copy verified at 390 and 1440 px.

## Lot 1: trust and copy

- Footer says `No cookies, privacy-friendly page analytics` instead of the "no tracking" overclaim.
- Removed the hero counters and the capability metric wall.
- Rewrote the hero and What I Do copy and CTAs; replaced the QA chip with `JAVA / SPRING BOOT`.
- Demoted the QA CV behind a secondary disclosure; removed the footer QA button.
- Capability proof links now target OdemLab, ProcureFlow, case studies and stack specifically.

## Lot 1.5: a public OdemLab note

- Added a standalone `/work/odemlab/` page: static HTML, no JS, same dossier language.
- Covers scope, order flow, contracts, migrations, admin notifications, architecture and trade-offs.
- Explicitly excludes the mobile app and AI diagnosis, and does not claim a public repository or production metrics.
- Linked from the OdemLab card and dialog, the sitemap, `llms.txt` and `portfolio.json`.
- The personal "what I'd do differently" is intentionally not written by AI.

## Lot 2: hierarchy, stack and process

- Work now shows three flagship dossiers (OdemLab, ProcureFlow, Smart Campus) and a collapsed "Other projects" list with the other four.
- Removed the filter row, filter counts and filter CSS; hierarchy replaces the equal-weight grid.
- Tech stack reduced to three categories and 12 items; the CV keeps the long list.
- Removed the six-step How I Work section; ProcureFlow's case study now carries three concrete decisions.
- Renumbered sections 01-07.
- Bundle: CSS ~80 KB, JS ~282 KB (down from ~86/286).

## Lot 3a: OdemLab regret and a Quality layer

- Added "What I'd do differently" to `/work/odemlab/`: mandatory account to order, payments implemented without end-to-end sandbox validation, and no upgrade-path migration test.
- The stack now has a dedicated Quality layer: Playwright, JUnit 5, Testcontainers, ArchUnit, axe-core.
- Delivery split into Docker and GitHub Actions; 4 categories, 16 items.
- The page explicitly says technical proof is not product proof.

## Lot 3b: the engineering gaps note

- Added `/work/odemlab/engineering-gaps/`: contract generated but not consumed, ArchUnit layers vs modules, Redis as shared state.
- The architecture note links to it after "What I'd do differently".
- Added to the sitemap, `llms.txt` and `portfolio.json`.
- SEO test guards the new page and the link between the two notes.

## Lot 3c: ProcureFlow release gates

- ProcureFlow's case study now has a "What I'd do differently" block: login throttling, invite-gated joins, backup/restore.
- It links the release readiness checklist in the repository.
- The block sits after the decisions and before the tags.
- Content test asserts two items and the checklist link.

## Lot 4: French route and dedicated case studies

- `/fr/` is generated at build time with French title, description, Open Graph, canonical and a French no-JS fallback.
- The language toggle now updates the URL: `/` for English, `/fr/` for French.
- Added EN/FR ProcureFlow case-study pages and FR versions of the OdemLab architecture and engineering-gaps notes.
- hreflang en/fr/x-default on every route; canonical per route; sitemap and `llms.txt` updated.
- Shared `work/note.css` for the static notes; no duplicated CSS.
- Tests cover `/fr/`, the URL toggle, the EN/FR notes and the sitemap.

## Lot 5: ProcureFlow evidence correction

- Added `docs/audit/case-study-facts.md` in the ProcureFlow repo: claim/evidence ledger, caveats and a do-not-claim list.
- Corrected the ProcureFlow page and dialog to **release candidate**, **solo, 52 days, 306 human commits**.
- Added the verified scope: 12 modules, 118 endpoints, 53 entities, 22 migrations.
- Added the verified quality: 236 IT + 87 unit/ArchUnit, 86.3% line / 69.2% branch, 80 Vitest, 116 Playwright.
- Replaced the stale “gates still open” regret with the real one: functional surface before abuse cases/operational proof, then release semantics behind the code.
- Added the no-public-demo, local-seeded, API-doubles, no-live-AI/email and no-external-pentest caveats.
- Linked the facts ledger from the dialog and the page.

## Humanization phase 3: asymmetric Work

- Desktop Work uses a 12-column grid: the lead project spans all columns, the next cards alternate 7/5 spans with small vertical offsets.
- Filtered views fall back to a uniform two-column grid, so filters never leave holes.
- Mobile stays single-column.
- No overflow at 390, 1024 or 1440 px.

## Lot 6: MP4 fallback and Lighthouse re-run

- Added `procureflow-demo.mp4` (H.264, 1.98 MB) as the first source; the WebM remains the fallback.
- Verified the MP4 is selected and plays in Chromium, Firefox and WebKit; duration 58.8 s, 1280x720.
- Replaced the old pre-FR Lighthouse rows with 2026-12-02 local runs: desktop 100/100/100/100; mobile EN and FR 94/100/100/100.
- Added the JSON reports and the exact command in `portfolio-improvement/testing/lighthouse/`.
- Fixed the FR manifest console error: favicon, apple-touch-icon and manifest links are now absolute, so `/fr/` no longer requests `/fr/site.webmanifest`.

## Lot 7: ProcureFlow video frame

- Replaced the default `<video>` with a browser-style frame: chrome bar, URL label, local-demo badge, custom play overlay and a footer with the MP4 download.
- The overlay is progressive enhancement: without JavaScript the native controls remain; with JavaScript they appear only after the first play.
- The frame uses the shared `work/demo.js`, absolute MP4/WebM sources and the site's dossier colours.
- Verified at 390 and 1440 px: no overflow, MP4 selected, overlay plays, no-JS controls remain.

## Lot 8: default-UI sweep

- Replaced the native video controls with a themed bar: play/pause, seek, time and fullscreen; the native controls remain only as the no-JS fallback.
- Added the same frame to both language pages; the seek range has custom track/thumb styling and the buttons are 44 px.
- The 404 page now uses the self-hosted Newsreader/Inter/JetBrains Mono, a gold top edge, a shadow, favicon and theme-color.
- The static note pages now carry favicon and theme-color; the no-JS fallback uses the theme fonts and custom list/disclosure markers.
- Added Firefox scrollbar colours, themed selection and Chrome autofill overrides to the SPA and static pages.
- Extended the SEO test for the custom controls; 184 targeted tests pass.
- Replaced the generic What I Do line icons with 56 px technical spec tags: `DB/API/UI`, `REQ/APR/BUD`, `LOCK/409/TEST` and `EN/FR/HREFLANG`; the `WhatIDo` chunk dropped from 4.3 kB to 2.2 kB.

## Lot 9: icon language sweep

- Removed the decorative stack-category icons (server, monitor, cloud, document, neural); the layer index, name and count now carry the header, and the real brand logos are the only icons left in the stack.
- Sharpened the dock, top-pill and theme icons to 1.5 px square caps so the functional chrome matches the technical tags.
- Kept the standard social, contact and brand icons: recognition beats novelty for those.
- Full 596-test suite passes after the change.

## Lot 10: Education level tags

- Replaced the Education landmark/microchip line icons with `BAC+5` and `BAC+2` level badges in the same 36 px dossier box.
- The first pass used the row accent; the sage `BAC+2` failed WCAG contrast at 7.7 px (3.96:1). The badge text is now gold, which passes, while the row keeps its amber/sage border.
- The tags fit at 390 and 1440 px; the `Experience` chunk dropped from 3.5 kB to 2.85 kB.
- Full 596-test suite passes (one WebKit dock-indicator retry; isolated rerun passes).

## Lot 11: final sharpening phases

- Hero: removed the two portrait chips, cut the plate to role + focus, kept one availability signal and only the email in the contact strip.
- Contact: added the Web3Forms privacy line; the page now says what the form provider is, not only what the analytics does.
- Demo: added a three-item text summary under the ProcureFlow video, so the silent recording is still readable without playing it.
- Galleries: added “Screens captured October 2026” to the project dialog; the dedicated pages already had the date.
- Data: moved meta/JSON-LD, `portfolio.json`, sitemap and note `dateModified` to 2026-12-06; exposed `demoVideo`/`demoPoster` in `portfolio.json` and the 59-second demo in `llms.txt`.
- Cursor: paused both rAF loops after 800 ms idle, removed the module-level TopLayerCursor listener, and skipped the page cursor while a dialog is open.
- Lighthouse 2026-12-06: desktop 100/100/100/100; mobile EN 93/100/100/100; mobile FR 94/100/100/100. Reports refreshed.

## Lot 12: post-review fixes

- CV: the footer and CV menu used paths relative to the document, so `/fr/` requested `/fr/assets/...` and returned 404. All CV links are now root-absolute, and a test resolves every link on both routes.
- Language: a client-side toggle now keeps canonical, `og:url` and `og:locale` aligned with the address bar; direct `/fr/` loads were already correct.
- Anchors: a target that mounts after the click now scrolls when it appears. Far targets render the `content-visibility` estimates for one scroll so the landing is accurate, with one settle correction. Tests cover a delayed Work chunk, a screenshot-free deep link and the Discuss action.
- Dialogs: projects without screenshots hide the empty count, gallery heading/note and the inert prev/next controls. Discuss closes deterministically and lands on `#contact` without racing `history.back()`. Focus restoration no longer scrolls the page.
- Cursor: idle stops scheduling without resetting the magnetic transforms (no snap-back on a hovered button); a timestamp replaces the per-move timeout; scroll wakes the cached geometry. The page cursor keeps tracking behind an open dialog again, so it reappears at the pointer on close instead of at the old card position.
- Contact: clear a pending 5 s notice reset when a new send starts, so a stale timer cannot flip the form back to idle mid-request. Demo fullscreen rejections are caught.
- CSS/assets: removed the duplicate `.hero-title` and the dead `.h-display`, `.grad-text` and `.tip-bottom` rules; the portrait now requests the 480 px file for the 300 px desktop slot.
- Tests: 608 pass across the four profiles. Mobile `fonts.ready` before the 412 px tap probe removes the one-off offscreen flake.
- Lighthouse 2026-12-06: desktop 100/100/100/100; mobile EN 94/100/100/100 (median of 91/94/94); mobile FR 94/100/100/100. Reports refreshed.

## Lot 13: ProcureFlow December media and facts refresh

- Re-recorded the silent 59-second demo against the December 2026 seeded stack: dashboard, suppliers, orders and receipt, budgets, analytics, audit trail, the approver decision, and the copilot landing. MP4 1.92 MB / WebM 1.54 MB, 1280×720, no audio.
- Replaced the six ProcureFlow gallery images with December captures at 800×450: dashboard, suppliers, approvals, budgets, analytics, copilot. The poster is the new dashboard.
- Synced the facts to the current build: 245 integration + 90 unit/ArchUnit tests, 86.5% line / 69.2% branch, 85 Vitest, 116 Playwright, 54 entities and 23 migrations. Updated What I Do, the project dossier, both static case studies and the tests.
- Kept the release caveat: the tag is annotated as a release candidate, the README says released, the checklist is unsigned and the changelog is missing. Screenshots no longer predate the UI.
- Fixed the ProcureFlow dev seed in the sibling repo: null-actor supplier updates no longer write an audit outbox row (PR #101), so a fresh demo volume seeds end to end.
- Dates moved to 2026-12-07 on the home metadata, `portfolio.json`, sitemap and the ProcureFlow notes. No Lighthouse re-run: this lot changes static media/copy, not the measured home shell; the 2026-12-06 reports remain current. Full 608-test suite passes.

## Lot 14: ProcureFlow December 8 refresh

- Re-recorded the 59-second demo against the current ProcureFlow main (`9d6c21d`): dashboard, suppliers, order receipt, invoice payment, budgets, analytics, audit trail and the approver decision. MP4 2.35 MB / WebM 1.92 MB, 1280×720, no audio. The video uses the 1600 desktop layout so the four KPI cards and chart stay in frame; the 1440 two-column layout is captured in the ProcureFlow docs screenshots.
- Replaced the six 800×450 gallery images with the December 8 captures: dashboard, suppliers, approvals, budgets, analytics, copilot. The poster is the new dashboard.
- Synced the facts to the current build: 247 integration + 90 unit/ArchUnit, 90.7% line / 70.8% branch, 85 Vitest, 116 Playwright, 35 JPA entities and 23 migrations. The backend CI link now points at run 47947775408.
- Release semantics now agree: the tag, README and CHANGELOG all say release candidate; the checklist is still unsigned. The dossier and static pages keep that caveat and no longer claim the README says released.
- The role now says 340+ commits (the stable non-Dependabot count), and the video chapters add invoice payments and the approver decision.
- The Discuss test now triggers the explore control directly, removing the Firefox/WebKit carousel-settling flake; the full 608-test run is clean.
- Dates moved to 2026-12-08 on the home metadata, `portfolio.json`, sitemap and the ProcureFlow notes. No Lighthouse re-run: only static media/copy and the case-study facts changed; the 2026-12-06 home reports remain current. Full 608-test suite passes.

## Lot 15: final polish

- Re-exported the six ProcureFlow gallery images at 1600×900 from the 1600 captures (45-70 KB each), so the 1180 px lightbox and the 2× dialog no longer upscale the old 800×450 files. Intrinsic dimensions in the dossier and both static pages now match.
- The home dossier's backend CI link now points at run 47947775408 in both languages, matching the static pages. The link label is "Tag v0.1.0" so it no longer implies a signed release.
- FR copy: "Faits du case study" became "Faits de l'étude de cas" in the dossier and static page. The contact promise is now "within a day" / "moins de 24 heures", consistent with the 24-hour reply badge.
- No Lighthouse re-run: static media/copy only; the 2026-12-06 reports remain current. Full 608-test suite passes.

## Lot 16: December 13 audit fixes

- Fixed the Smart Campus card using render index 2 instead of project index 4, which showed MediCare's PHP/Laravel tags and thumbnail. Added a regression assertion that Campus shows Flutter and not Laravel.
- Corrected OdemLab's public contract claim everywhere: the generated OpenAPI artifact is diffed in CI, but the web app imports hand-written runtime types. Updated the dossier, Experience, both architecture notes, the gaps intro, llms.txt and both no-JS fallbacks; linked the gaps note.
- Replaced the generic interest chips with the facts Ahmed supplied: martial arts gym training and public GitHub projects.
- Mobile hero now names Ahmed and expands PFE with Feb-Jun 2027 in the short lede. Tightened the 320-480 portrait spacing so the French direct email clears the dock at 375x812.
- Reduced motion now resets the dock transform and stops the remaining top-pill, spinner and status animations.
- Removed the ProcureFlow play overlay's conflicting aria-label so its accessible name matches the visible text; wrapped the top controls and static back links in landmarks.
- Deep links to collapsed projects open the disclosure before scrolling; the dock clears its active state at the hero; dialogs and the lightbox wrap Tab focus.
- The URL now owns the language: a stale saved preference cannot render French on `/`, and client switches update title, description, OG/Twitter fields and image alt text together.
- "Discuss this project" carries the project into the contact message and subject; form validation now uses the site dictionary instead of the browser language.
- No-JS fallbacks now link both standalone case studies and state ProcureFlow's 247 integration tests / 90.7% line coverage; llms.txt labels the five hash-only dialogs as interactive.
- ProcureFlow now links the current operations release checklist, and the About "Currently" duplication is gone. README claims, JSON-LD address/affiliation and the portrait preload sizes were corrected.
- Post-fix live Lighthouse on 2026-12-13: mobile 95/100/100/100 (LCP 1.3 s, CLS 0.034) and desktop 100/100/100/100 (LCP 0.7 s, CLS 0). The mobile drop from 96 is a TBT/lab variance, not a layout or accessibility regression. Full 608-test suite passes.

## Lot 17: small audit pass

- Desktop hero lede now expands "final-year internship (PFE), Feb-Jun 2027"; the mobile short lede already carried it.
- Restored the direct email at 320x844, where it clears the dock with 55 px. Only portrait screens at 700 px height or less hide it now.
- Renamed the project "Outcome" label to "Delivered" / "Livré" because the values describe shipped scope, not measured impact.
- Raised the gallery note and contact privacy copy from 0.56-0.58rem to 0.72rem, and capped dialog prose at 68ch.
- Privacy copy now inventories what GoatCounter actually receives: page views plus performance/error events, no cookies or advertising trackers. `llms.txt` matches.
- Full 608-test suite passes.

## Lot 18: precise ProcureFlow release status

- About now says post-tag hardening and stack modernization (Java 25 LTS / Spring Boot 4.1), not "preparing the release candidate".
- The ProcureFlow dossier and both static pages state that v0.1.0 is the tagged, unsigned release candidate (29 November 2026), the checklist is still unsigned, no newer candidate or tag exists, and current main is on post-tag hardening and stack modernization, not release signing.
- Added a Release status section to both static pages with an evidence snapshot: ProcureFlow main `b7c303d` and status wording PR #117.
- `portfolio.json` now carries `releaseTagged`, `releaseChecklist`, `newerCandidate`, `currentWork` and `statusSource`; `llms.txt` and both no-JS fallbacks carry the same status.
- Full 608-test suite passes.

## Lot 19: cleanup and code-quality pass

- Project metadata is now keyed by stable IDs: `PROJECT_IDS` plus `PROJECT_TAGS`, `PROJECT_THUMBS` and `PROJECT_GALLERIES` records. The Work card and dialog no longer read positional arrays; the Campus bug class is removed rather than merely fixed.
- Removed confirmed dead CSS tokens (`--amber`, `--cocoa`, `--thumb-ink`, `--gridline-soft`, `--shadow`), stale `.top-left` rules, a duplicate `.job:hover .job-card` rule, a duplicate `.cap-icon` border, and the old “How I Work” comment. Amber variants now resolve to `--gold`; dark sage is green to match light status semantics.
- Removed unused i18n fields `namePh`, `emailPh`, `msgPh`, `nav.resume` and `dock.toggle`.
- Analytics now sends only event paths/counts; the dead `meta` payload the GoatCounter script ignored is gone.
- Removed stale `.hero-stats` test assertions for an element that no longer exists.
- Pruned the brand-icon registry from 37 to the 13 icons the current stack renders; the BehindTheWork chunk drops from 45.6 KB to 18.2 KB (gzip 19.4 KB to 7.9 KB). Removed the duplicate `scripts/extract-icons.cjs` and documented the remaining utility.
- Added `DESIGN.md`: color/type/spacing/radius/motion tokens, component rules, project-data contract, accessibility contract and GitHub Pages constraints.
- Full 608-test suite passes.

## Lot 20: secondary static case studies

- Added standalone EN/FR pages for the five secondary projects: MediCare, FitTrack, Smart Campus, SmartSummarizer and Cane counting.
- Each page has a distinct problem, scope, decisions and honest limits drawn from existing verified facts. No metrics, public repos, demos or team ownership are invented.
- Each page carries canonical, hreflang EN/FR/x-default, OG/Twitter metadata, TechArticle JSON-LD, a mobile back link and shared `note.css`.
- FitTrack and Smart Campus include selected existing screenshots; MediCare, SmartSummarizer and Cane counting state that screens/repositories are private.
- The project cards and dialogs now link to the standalone pages; internal links open in the same tab, external links keep `target="_blank"`.
- Updated `portfolio.json`, `llms.txt`, sitemap (10 new URLs), both no-JS fallbacks and README.
- Added regression coverage for all 10 pages, sitemap entries, machine-readable links, card links and static-page axe scans in both languages.
- Full 608-test suite passes.

## Lot 21: secondary-page UI/UX polish

- The five-item meta grid now spans the last odd item across both columns, removing the empty dark cell visible under Repository. Four-item pages are unchanged.
- Split redundant Role/Context values on FitTrack, Smart Campus and SmartSummarizer: role is the actual role, context carries the project type and team size.
- `Lire en français` / `Read in English` now has a 44 px tap target.
- FitTrack screens use a full-width lead image followed by two half-width images; Smart Campus uses a three-up portrait row on desktop and one column on mobile. No horizontal overflow at 1440 or 375.
- Full 608-test suite passes; static-page axe scans pass in both languages.

## Lot 22: OdemLab in What I do

- Added a fifth capability card, "Build the order flow end to end" / "Construire le flux de commande de bout en bout", naming OdemLab as private team work at Zorium.
- The card records the Spring Boot order-flow ownership (server-side pricing, explicit states, idempotency), the Next.js/React storefront and back-office work, and the documented hand-written runtime-types gap.
- The card links to the existing `/work/odemlab/` case study. The section sub now names Next.js and states that some work is private.
- The fifth card uses a two-column feature layout: capability copy and the engineering note on the left, and an OdemLab at-a-glance panel on the right with the client, year, team size and stack. The note is visible immediately; the wide card has no Details toggle. It stacks below 900px and on mobile.
- Added Next.js to the Frontend row in Tech Stack, with its icon, in both languages.
- Added EN/FR content regression coverage and a desktop/mobile layout test.
- Full 616-test suite passes.

## Lot 23: human copy pass

- Selected work title is now "Projects I can walk you through." / "Des projets que je peux vous expliquer."; the subtitle reads "Three detailed case studies, plus four shorter project pages." / "Trois études de cas détaillées, et quatre projets présentés plus brièvement."
- Replaced "Other projects" with "More projects", "Explore project" with "Open the case study", "Discuss this project" with "Talk about this project", and "Project screens" with "Screens". Rewrote the walkthrough and gallery notes.
- Hero now says "I build the backend and the screen that uses it." / "Je construis le backend et l’écran qui l’utilise."; the lede is first-person and specific.
- What I do now uses plain capability titles: "Build the backend and the interface", "Make approvals and budgets clear", "Test the paths that matter", "Keep English and French in sync".
- About is now "How I got here." / "Comment j’en suis arrivé là." with "The short version." / "La version courte."
- Tech Stack is now "The tools I reach for." / "Les outils que j’utilise." with a plain sub.
- Labels are plainer: "What shipped", "Technical notes", "Choices", "Facts and sources".
- Static case studies use "Choices I made" / "Mes choix" and "What I'm not claiming" / "Ce que je ne prétends pas"; the OdemLab gaps note no longer says "the check is theater".
- Removed the "A tag is not a release; a release is a signed trail of evidence" slogan from ProcureFlow; the release facts remain unchanged.
- Updated the public README from "flagship/dossier" wording to "detailed case studies" and "editorial layer".
- Full 616-test suite passes.

## Lot 24: secondary surface polish

- 404: the kicker now reads "Page not found" instead of "Dossier not found"; the panel uses the site card color, follows the light/dark radius, drops the elevation shadow and balances the bilingual heading.
- React error fallback: now a real `<main>` with the site atmosphere, a flat card panel, automatic focus on the error heading, and human EN/FR copy ("This page hit a problem." / "Cette page a rencontré un problème.").
- Mobile audit at 320, 375, 390 and 430 px: no horizontal overflow; contact form fits after its reveal; top controls, dock, cards, footer, 404 links and static case-study screens remain inside the viewport.
- Skeleton and image-failure audit: delayed gallery images show 3 skeletons and clear to 0; blocked images show 3 error panels with 44 px retry buttons; no overflow.
- Full 616-test suite passes.

## Lot 25: typography comfort pass

- Kept the Newsreader / Inter / JetBrains Mono pairing. No font swap was needed.
- Raised reading prose in project cards, dialogs, capability cards, engineering notes and education descriptions to `0.9rem` at `1.65` line-height. Metadata and captions stay smaller so the hierarchy holds.
- Added `text-wrap: balance` to display headings and `text-wrap: pretty` to paragraphs and list items.
- Raised static-page captions, stack chips, meta labels, demo labels and footer text from `0.52`-`0.64rem` into the `0.6`-`0.68rem` range.
- Preloaded the italic Newsreader face used above the fold. Normal, italic and mono faces now load on the same critical path.
- Full 616-test suite passes.

## Lot 26: justified prose and text placement

- Long prose is justified from 720px up with `hyphens: auto`, `text-align-last: left` and `text-justify: inter-word`.
- Below 720px the same prose stays left-aligned, avoiding rivers and stretched gaps in narrow columns.
- The justified set is limited to real reading text: hero lede, section intros, About, project dialog descriptions/notes/decisions, job points and education descriptions. Metadata, labels, buttons, card snippets and short UI copy stay ragged or left-aligned.
- Static case-study pages now use a 760px wrap and a 68ch prose measure, so text keeps a comfortable line length while meta blocks and screenshots can run wider.
- Full 616-test suite passes.

## Lot 27: design-craft and engineering-craft audit pass

- Ran the design-craft CSS scanner, contrast checks and state audit. Key token pairs pass contrast: faint 6.88 dark / 6.23 light, muted 10.87 / 6.95, gold 8.23 / 5.58.
- Raised the remaining desktop targets to 44px: language switch, theme button, footer social icons, footer links, back-to-top, copy-email button, project-dialog links, case-notes summary and capability proof links. Compact dock icons at 320px and the <=430px short-height hero rule remain documented exceptions.
- Added shared disabled styles for buttons, fields and form controls, plus pressed/active feedback for secondary controls.
- Added active states to static case studies and the 404, plus reduced-motion handling for static smooth scrolling.
- The design-craft state scan now reports focus-visible, hover, active, disabled, error and reduced-motion all present in the main stylesheet.
- Remaining finding: the CSS token scan still reports raw spacing/type/motion/color literals across the existing stylesheet (G7). That is pre-existing structural debt, not introduced here; resolving it requires a separate tokenization pass.
- Full 616-test suite passes.

## Lot 28: ProcureFlow screens, demo and facts refresh

- Refreshed the ProcureFlow case study against `main` `7c9627e` (UI maturity pass PR #124, merged 14 December 2026).
- Replaced the six gallery images with 1600×900 WebP captures from the updated live seeded-demo build: dashboard, approvals, suppliers, budgets, analytics, copilot. Updated bilingual alt text to match the new layouts.
- Re-recorded the 59.0 s silent local demo at 1280×720, 30 fps, no audio (MP4 2.16 MB / WebM 1.63 MB): sign-in, dashboard financial pulse, supplier dossier, Cloud credits request, approval inbox, budget filters, populated all-time analytics, audit trail and copilot modes. Updated poster, aria labels, chapters, size labels and dates on both static pages.
- Synced the facts: Java 25 LTS and Spring Boot 4.1.3 on main, 247 integration + 90 unit/ArchUnit tests, JaCoCo 90.6% line / 70.7% branch, 85 Vitest and 117 Playwright runs, 370+ commits. Kept v0.1.0 as the tagged, unsigned release candidate with no newer tag or candidate.
- Updated the EN/FR dossier, About status, static pages, meta/JSON-LD dates, `portfolio.json`, `llms.txt`, sitemap, no-JS fallbacks, README and `DESIGN.md`. Backend CI now links run 49161571957; static pages also link frontend run 49377622916.
- Added SEO and dossier assertions for the new main commit, PR #124, coverage, Playwright runs, Spring Boot 4.1.3 and CI links.
- Build, lint and 41 targeted Chromium checks pass; full 616-test suite passes.

## Lot 29: CV and project evidence sync (17 December 2026)

- Replaced the four portfolio CV PDFs in place (`CV_Ahmed_Ouarrali_EN.pdf`, `CV_Ahmed_Ouarrali_FR.pdf`, `CV_Ahmed_Ouarrali_QA_EN.pdf`, `CV_Ahmed_Ouarrali_QA_FR.pdf`) with the 17 December builds, keeping the existing URLs.
- Refreshed OdemLab from the updated CV and project evidence: the OpenAPI runtime-types gap is closed (PR #43 `3d4939f8`, 52 DTOs, `api-contract` CI job green on run 49671482093); added the shared design system, purchase funnel, cancellable long operations (PR #42 `905d144f`), order service split under characterization tests (PR #44), PostgreSQL NOTIFY/LISTEN admin emails and tab sync, seeded back-office audits and the risk-based QA pass with dated flake quarantine.
- Rewrote the EN/FR engineering-gaps notes around "One gap closed, two still open." / "Un écart fermé, deux encore ouverts." while keeping the ArchUnit and Redis gaps.
- Refreshed ProcureFlow against main `70d5e50`: 123 unit/ArchUnit tests, CI JaCoCo artifact 91.77% line / 73.30% branch (phrased 91.8% / 73.3%), PIT 99% (100 of 101 mutants killed), 121 Playwright runs, 378 non-Dependabot commits, PRs #125/#126, runs 50063625940, 50063622544, 50063622634, 50063622522 and 50063622693. Kept v0.1.0 as the tagged, unsigned release candidate (29 November 2026) with no newer tag or candidate, and added the QA NO-GO for production gate (automated quality CLEAN; rollback, staging smoke, live provider proof and fresh performance evidence unverified).
- Synced `src/i18n-data.ts`, `index.html`, `scripts/fr-fallback.html`, `public/llms.txt`, `public/portfolio.json`, `public/sitemap.xml`, `README.md`, meta/JSON-LD dates (2026-12-17) and the EN/FR content and SEO assertions.
- Build, lint and full 616-test suite pass.

## Lot 30: post-sync audit pass

- Trimmed static case-study descriptions across meta, Open Graph, Twitter and JSON-LD to 137-158 characters so search snippets do not cut mid-sentence; all 14 EN/FR pages now stay within the 160-character limit.
- Aligned positioning copy with the CVs: role strings read Java / Spring Boot across home metadata, 404, README, `llms.txt`, `portfolio.json`, FR build metadata and static footers. Java 21 stays only on OdemLab facts; ProcureFlow's stack still says Java 25 LTS.
- Refreshed the improvement records: removed the stale dedicated-case-study item from `remaining-improvements.md`, added Lot 29 and Lot 30 to `final-report.md`, and aligned the positioning line in `portfolio-improvement/README.md` and the initial audit.
- Added static description-length and role-string assertions to the existing raw-HTML SEO test.
- Audited all 37 external links: 35 return 200; `api.web3forms.com` returns 403 and LinkedIn returns 999 to automated clients, both expected anti-bot responses for the form endpoint and profile link.
- Performance inputs stay sane: hero image preloaded with `fetchpriority="high"`, four font faces preloaded (211 KB total), gallery images lazy WebP with dimensions, static video `preload="metadata"` with a poster, main JS 92.7 KB gzip.
- Full 616-test suite passes.

## Lot 31: anti-slop cleanup and mobile polish

- Removed all literal em and en dashes from source, copy, static pages, docs and fixtures, rewording prose with commas, colons, parentheses and hyphen ranges. Removed decorative middle dots and non-keeper arrow glyphs across the UI, metadata, fallbacks, `llms.txt`, static case-study pages and generated banner markup. Documented keepers remain: hero primary CTA, dialog prev/next, external GitHub links and palette keycaps.
- Replaced glyph-driven decoration with CSS or shared icons: static lead rule on back links, border chevron on back-to-top, CSS triangle on the ProcureFlow play overlay, shared `UiIcon` controls in the dialog and lightbox, static sage ring on copy confirmation, and static SVG status icons on contact states.
- Removed residual generated-site motion and surface tells: instant theme toggle (no View Transition, blur or body transition), opacity-only dialog fades with the existing `.is-closing` exit, flat panels and sheets with no shadows, static skeletons, no load-time dock or pill entrances, and no hover zoom on gallery shots.
- Mobile polish: single-column case-study dialog gallery at 640px and below, tighter dialog header and title scale, safe-area-aware width and padding for the command palette, contents sheet, note viewer bar, note frame and static note body, 44px screenshot viewer controls, and body safe-area padding on static notes.
- Extended Playwright coverage for glyph-free static routes, CSS back-link and play shapes, mobile viewer safe area and 44px controls, and single-column dialog galleries. Build, lint and the full local four-engine suite pass (902 passed, 2 skipped).

## Lot 32: mobile interaction life

- Scroll progress now spans the viewport and scales with `transform: scaleX()` instead of writing width every scroll frame, keeping mobile scrolling on the compositor.
- Timeline markers fill as the scroll line reaches each row through `.job.is-reached`, replacing hover as the only way to fill a node, and retract when scrolling back up.
- Card previews fade in when their image load settles (`.thumb-stage.is-ready`), while print keeps them visible; already-ready carousels switch shots without replaying the fade.
- Static note viewer mirrors the React lightbox swipe behavior (40px threshold, horizontal dominance, ignored short or vertical gestures) with `touch-action: pan-y`, and fades shots in on load through `aria-busy` and `.shot-frame.is-ready`.
- Added tactile active feedback to hero links, contact links, tag toggles, case-note summaries, back-to-top, command palette rows, contents sheet rows and the dock chip label.
- Extended reduced-motion rules in both stylesheets to drop the new image fades and active-state transitions.
- Extended Playwright coverage for progress transforms, timeline marker reach and retraction, swipe navigation, viewer fade and busy state, preview fade and print visibility, press feedback, and reduced-motion behavior. Build, lint and the full local four-engine suite pass.

## Lot 33: larger mobile project previews

- Phones now inset the thumbnail stage `8px 10px 40px` instead of `12px 46px 38px`, so screenshots use nearly the full card width (about 338px at a 390px viewport instead of 266px).
- The existing 44px dark carousel platters overlay the plate edges at left and right, keeping 44px touch targets and `object-fit: contain` without dedicating gutters to them.
- Added a mobile check at 390px and 320px for screenshot width, containment, centering, overlay controls and 44px targets; updated `DESIGN.md`.

## Lot 34: phone section rhythm and metadata legibility

- Phone section rhythm now steps down smoothly from 104px desktop to 64px at 820px and below, 56px at 640px and below, 48px at 420px and below, and 32px in short landscape, replacing the abrupt 64px to 36px drop at 420px.
- Raised the smallest phone metadata: capability specs and the "Used in" stack cross-reference label now stay at `0.62rem` instead of `0.58rem` and `0.55rem`.
- Updated the mobile rhythm test expectations, added a 390px and 320px metadata legibility check (font size, label visibility, cross-reference links, overflow), and updated `DESIGN.md`.

## Lot 35: test-count and ProcureFlow evidence wording

- README now reports the current 932 local Playwright checks (930 passed, with the Chromium-only PDF check skipped on Firefox and WebKit), replacing the stale 840 checks and 838 passed figures; the GitHub About description is updated to match.
- Removed the mixed aggregate "643 automated tests" and "643 automated test executions" phrases from the ProcureFlow static pages, EN and FR fallbacks and `llms.txt`, so the four evidence counts (250 integration tests, 187 unit/ArchUnit tests, 85 Vitest tests and 121 Playwright runs) are listed independently.
- Renamed the machine-readable ProcureFlow evidence field to `automatedTestExecutions` in `portfolio.json` and aligned `countsNote` to say "121 Playwright runs".
- Extended `e2e/seo.spec.ts` to guard the independent evidence wording, the JSON field rename and the absence of the old aggregate phrasing on raw HTML, `/fr/`, `llms.txt` and both ProcureFlow case-study pages.
- Build, lint and the full local four-engine suite pass (930 passed, 2 skipped, 932 total).
