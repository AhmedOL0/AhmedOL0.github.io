# Final verification

## Commands

- `npm run lint`
- `npm run build`
- `npx playwright test --workers=4 --reporter=dot`

## Results

- Lint: clean.
- Production build: passes.
- Playwright: 616 tests across chromium, firefox, webkit and mobile-chrome.
- Axe-core: no serious/critical violations in light, dark or with the CV menu open.
- Lighthouse 2026-12-06: desktop 100/100/100/100; mobile EN 94/100/100/100 (median of 91/94/94); mobile FR 94/100/100/100. TBT 10 ms mobile, CLS 0.
- Raw HTML check: contains the name, Zorium experience, selected project content, email and CV links; no phone number.
- Machine-readable check: `llms.txt` and `portfolio.json` contain the four internships and case-study URLs.
- 404 check: renders at 390 and 1440 px in light and dark, with no horizontal overflow and no auto-redirect.
- Loading states: delayed chunks show the four-card skeleton at 390 and 1440 px with no overflow.
- Failure states: aborted images show the fallback and retry in Work, the project dialog and the lightbox; the hero shows the AO monogram; retry reloads the image.
- Cursor check: magnetic cursor present on fine pointers, native pointer on coarse pointers, dialog cursor stays above the top layer.
- Humanization check: colophon and serif Work labels render at 390 and 1440 px with no overflow.
- About check: no field-notes or principles block; the personal body and currently strip render in EN and FR at 390 and 1440 px with no overflow.
- Work asymmetry: 12-column grid at 1024 and 1440 px with 7/5 spans, no overflow; filtered views uniform; mobile single column.
- Lot 1 check: no hero stats, no capability metrics; QA CV nested; footer analytics claim; hero/What I Do copy; no overflow at 390 and 1440 px.
- Lot 1.5 check: `/work/odemlab/` returns 200, contains scope, order flow, contracts and migrations; the OdemLab card and dialog link to it.
- Lot 2 check: 3 flagship cards, 4 other-project rows, no `#how-i-work`, 3 stack categories and 12 items, 3 ProcureFlow decisions, sections numbered 01-07, no overflow.
- Lot 3a check: `/work/odemlab/` contains "What I'd do differently", sandbox and upgrade-path; stack has 4 categories, 16 items and a dedicated Quality layer.
- Lot 3b check: `/work/odemlab/engineering-gaps/` returns 200 and contains generated, ArchUnit, Redis and shared state; the architecture note links to it.
- Lot 3c check: ProcureFlow dialog has 2 "what I'd do differently" items and a release checklist link; no overflow at 390 and 1440 px.
- Lot 4 check: `/fr/` returns 200 with French title/fallback and hreflang; language toggle goes `/` → `/fr/` → `/`; EN/FR note pages return 200 with hreflang; sitemap lists all routes.
- Lot 5 check: ProcureFlow page says release candidate, solo/52 days, 86.3%/69.2%, no public demo; dialog links `case-study-facts.md`; no stale "gates still open" claim.
- No-JS check: the static summary renders availability, experience, education, CV hierarchy and selected work at 390 and 1440 px with no horizontal overflow.
- JS check: React replaces the fallback and renders a single app heading with no console errors.
- CV downloads: Full-Stack EN/FR and QA EN/FR return HTTP 200 with `application/pdf`.
- Lot 6 check: MP4 is the first video source and plays in Chromium, Firefox and WebKit; Lighthouse 2026-12-02 desktop 100/100/100/100, mobile EN/FR 94/100/100/100; FR manifest console errors are clear after the absolute favicon/manifest links.
- Lot 7 check: the ProcureFlow video frame renders at 390 and 1440 px with no overflow; the custom overlay starts the MP4; without JS the native controls and hidden overlay remain; the 184 targeted tests pass.
- Lot 8 check: custom play/pause, seek and fullscreen controls work; toggle/seek labels and time update; 44 px targets at 390 px; no-JS keeps native controls; the 404 uses Newsreader/Inter; the static fallback and note pages use the theme fonts, favicon and theme-color; the What I Do spec tags fit at 390 and 1440 px with no overflow; 184 targeted tests pass.
- Lot 9 check: the stack headers no longer render decorative category icons; the dock/top-pill/theme icons use 1.5 px square caps; social and brand icons stay standard; 596 tests pass.
- Lot 10 check: Education uses `BAC+5`/`BAC+2` badges instead of line icons; both fit at 390/1440 px; the gold badge text passes WCAG contrast; 596 tests pass (one WebKit retry, isolated pass).
- Lot 11 check: hero has no portrait chips and a two-row plate; contact privacy line is visible; project dialog carries the October 2026 capture note; the ProcureFlow page has a three-item video summary; dates are 2026-12-06; the cursor loops idle-pause; Lighthouse 2026-12-06 is desktop 100/100/100/100, mobile EN 93/100/100/100 and mobile FR 94/100/100/100; 596 tests pass.
- Lot 12 check (post-review): FR CV links resolve on `/fr/`; language toggles update canonical/og URLs; lazy/deep anchors land after the chunk mounts; screenshot-free dialogs hide the empty count/nav/gallery; Discuss closes deterministically and lands on contact; cursor idle keeps the magnetic offset instead of snapping; the contact reset timer cannot clear a new send; fullscreen rejections are handled; dead CSS removed; 608 tests pass; Lighthouse 2026-12-06 desktop 100/100/100/100, mobile EN 94/100/100/100 (median 91/94/94), mobile FR 94/100/100/100.
- Lot 13 check: the December ProcureFlow demo is 59.0 s (MP4 1.92 MB / WebM 1.54 MB, 1280×720, no audio) and covers the dashboard, suppliers, orders/receipt, budgets, analytics, audit, approver decision and copilot landing; the six gallery images are December captures; the case-study facts are 245 IT + 90 unit/ArchUnit, 86.5/69.2, 85 Vitest, 116 Playwright, 54 entities and 23 migrations; the release caveat is retained; dates are 2026-12-07; 608 tests pass.
- Lot 14 check: the December 8 demo is 59.0 s (MP4 2.35 MB / WebM 1.92 MB, 1280×720, no audio) and covers the dashboard, suppliers, order receipt, invoice payment, budgets, analytics, audit trail and the approver decision; the six gallery images are December 8 captures; the facts are 247 IT + 90 unit/ArchUnit, 90.7/70.8, 85 Vitest, 116 Playwright, 35 JPA entities and 23 migrations; the tag/README/CHANGELOG now agree on release candidate with the checklist still unsigned; dates are 2026-12-08; a clean 608-test run passes.
- Lot 15 check: the six gallery images are 1600×900 (45–70 KB each) and fill the 1180 px lightbox without upscaling; the dossier's EN/FR backend CI links point at 47947775408; the release link reads "Tag v0.1.0"; the FR dossier and static page use "étude de cas"; the contact copy is consistent; 608 tests pass.
- Lot 16 check: Campus shows Flutter tags/thumbnail; OdemLab states hand-written runtime types everywhere; mobile 375×812 FR email clears the dock by 14 px; reduced-motion dock is visible; language switches update description/OG; collapsed #work-* links open; Discuss prefills the project; static ProcureFlow axe has no serious/critical; 608 tests pass. Post-fix live Lighthouse: mobile 95/100/100/100 (LCP 1.3 s, CLS 0.034), desktop 100/100/100/100 (LCP 0.7 s, CLS 0).
- Lot 17 check: desktop lede states the final-year internship (PFE), Feb-Jun 2027; 320×844 email is visible and clears the dock by 55 px; only portrait screens at 700 px height or less hide it; project labels read "Delivered"/"Livré"; gallery note and privacy copy render at 0.72rem; dialog prose is capped at 68ch; the privacy copy inventories GoatCounter page views plus performance/error events; 608 tests pass.
- Lot 18 check: About says post-tag hardening and stack modernization (Java 25 LTS / Spring Boot 4.1); the ProcureFlow dossier and both static pages state v0.1.0 is the tagged, unsigned release candidate (29 November 2026), the checklist is still unsigned, no newer candidate or tag exists, and main b7c303d is on hardening and modernization, not release signing; `portfolio.json` and `llms.txt` carry the same status and PR #117 evidence; 608 tests pass.
- Lot 19 check: project tags/thumbs/galleries are keyed by `PROJECT_IDS`; the Campus card still shows Flutter and its own thumbnail; no `--amber`/`--cocoa`/`--thumb-ink`/`--gridline-soft`/`--shadow` token consumers remain; no `.top-left`, duplicate `.job:hover .job-card`, duplicate `.cap-icon`, or `.hero-stats` assertions remain; the icon registry is pruned from 37 to 13 entries and the BehindTheWork chunk is 18.2 KB (7.9 KB gzip); `DESIGN.md` documents the system; 608 tests pass.
- Lot 20 check: MediCare, FitTrack, Smart Campus, SmartSummarizer and Cane counting each have EN/FR static pages with canonical, reciprocal hreflang, OG/Twitter metadata, TechArticle JSON-LD and shared `note.css`; all 10 URLs are in the sitemap and `llms.txt`; cards and dialogs link to them; internal links open in the same tab; static-page axe scans pass in EN and FR; 608 tests pass.
- Lot 21 check: the five-item meta grid has no empty cell (Repository spans both columns); FitTrack uses a full-width lead screenshot plus two half-width shots; Smart Campus uses a three-up portrait row on desktop and one column on mobile; `Lire en français` has a 44 px tap target; no horizontal overflow at 1440 or 375; 608 tests pass.
- Lot 22 check: What I do adds a fifth card for OdemLab as private team work at Zorium, naming Spring Boot order-flow ownership (server-side pricing, explicit states, idempotency) and Next.js/React storefront/back-office work, with the hand-written runtime-types gap shown as a visible engineering note; the card uses a two-column feature layout with an OdemLab at-a-glance panel and links to `/work/odemlab/`; Next.js also appears in the Frontend Tech Stack row with its icon in EN and FR; EN/FR content assertions and a 1440/375 layout test cover the card; 616 tests pass.
- Lot 23 check: hero reads "I build the backend and the screen that uses it." / "Je construis le backend et l’écran qui l’utilise."; What I do uses "Build the backend and the interface", "Make approvals and budgets clear", "Test the paths that matter" and "Keep English and French in sync"; About reads "How I got here." / "The short version."; Tech Stack reads "The tools I reach for."; Selected work uses "Projects I can walk you through.", "Three detailed case studies, plus four shorter project pages.", "More projects", "Open the case study", "Talk about this project" and "Screens"; labels read "What shipped", "Technical notes", "Choices" and "Facts and sources"; static case studies use "Choices I made" / "Mes choix" and "What I'm not claiming" / "Ce que je ne prétends pas"; the ProcureFlow release slogan is gone while the unsigned-RC facts remain; the README uses "detailed case studies" and "editorial layer"; 616 tests pass.
- Lot 24 check: 404 reads "Page not found" with a flat card-matched panel and no shadow; the React error fallback is a `<main>` with a focused heading and human EN/FR copy; 320/375/390/430 px audits show no horizontal overflow, the contact form fits after reveal, and static screens stay one column; delayed gallery images show 3 skeletons that clear to 0; blocked images show 3 error panels with 44 px retry buttons and no overflow; 616 tests pass.
- Lot 25 check: card descriptions, dialog case/notes, capability descriptions, engineering notes and education descriptions render at 0.9rem/1.65; static captions, stack chips, meta labels, demo labels and footer text render at 0.6-0.68rem; headings use balanced wrapping and prose uses pretty wrapping; the italic Newsreader face is preloaded; no horizontal overflow at 320/375/390/1440; 616 tests pass.
- Lot 26 check: long prose is justified from 720px with `hyphens: auto`, `text-align-last: left` and `text-justify: inter-word`; below 720px it is left-aligned; static pages use a 760px wrap and 68ch prose measure; metadata, labels, buttons and short card copy stay left-aligned; no horizontal overflow at 320/375/390/1440; 616 tests pass.
- Lot 27 check: design-craft contrast checks pass for faint/muted/gold pairs in both themes; 44px targets cover language switch, theme button, footer icons/links, back-to-top, copy button, project-dialog links, case-notes summary and capability proof links; disabled/active states and static reduced motion added; main stylesheet state scan reports focus-visible, hover, active, disabled, error and reduced-motion all true; remaining G7 token scan reports pre-existing raw literal debt; 616 tests pass.

## Not measured

- Independent (third-party) Lighthouse scores; the local 2026-12-06 runs are in `portfolio-improvement/testing/lighthouse/`.
- Independent axe score.
- Real-device visual scoring.
- Live demo availability.

Those require an external review environment or assets that are not in this repository.
