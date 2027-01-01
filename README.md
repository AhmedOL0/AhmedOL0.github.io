<p align="center">
  <a href="https://ahmedol0.github.io">
    <img src="docs/readme-banner.png" alt="Ahmed Ouarrali, Java / Spring Boot full-stack engineer. Portfolio cover with portrait and availability." width="100%">
  </a>
</p>

<h1 align="center">Ahmed Ouarrali · Portfolio</h1>

<p align="center">
  <strong>Java / Spring Boot full-stack engineer</strong><br>
  Open to a final-year engineering internship (PFE) · February-June 2027 · Morocco / Europe / remote
</p>

<p align="center">
  <a href="https://ahmedol0.github.io"><img src="https://img.shields.io/badge/live-ahmedol0.github.io-7C5C2E?style=flat-square&logo=github" alt="Live site"></a>
  <a href="https://github.com/AhmedOL0/AhmedOL0.github.io/actions/workflows/deploy.yml"><img src="https://github.com/AhmedOL0/AhmedOL0.github.io/actions/workflows/deploy.yml/badge.svg" alt="Deploy status"></a>
  <img src="https://img.shields.io/badge/React-19-149ECA?style=flat-square&logo=react&logoColor=white" alt="React 19">
  <img src="https://img.shields.io/badge/TypeScript-strict-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript strict">
  <img src="https://img.shields.io/badge/Playwright-840_checks-2EAD33?style=flat-square&logo=playwright&logoColor=white" alt="840 Playwright checks">
</p>

<p align="center">
  <a href="#case-studies">Case studies</a> ·
  <a href="#quality-gates">Quality gates</a> ·
  <a href="#run-locally">Run locally</a> ·
  <a href="#contact">CVs and contact</a>
</p>

---

I'm Ahmed, a full-stack engineer focused on Java and Spring Boot. I build and test end-to-end products, from backend contracts to the interface people use.

This repository is the source of my portfolio. It is not just a landing page: it is a set of engineering case studies, with role, architecture, testing evidence and trade-offs where the project supports them.

> `EN / FR` · `dark / light` · `3 detailed case studies` · `4 other projects` · `840 Playwright checks` · `4 browser profiles` · `cookie-less analytics`

## What makes it different

- **Case studies with evidence**: projects open a case study with the details that are available; the three main cases add role, architecture and screenshots, with testing evidence where available. ProcureFlow also has a custom-framed 59-second local demo. Case studies are shareable through hashes; all seven projects have standalone EN/FR pages. The standalone notes share the main page's paper grain, open screenshots in a native dialog viewer with keyboard and swipe navigation, and print as an A4 dossier with expanded disclosures and localized case-study URLs.
- **Claims trace to the final CVs**: no invented metrics or demos. OdemLab's mobile app and AI diagnosis are explicitly labelled as teammates' work; my contribution was backend and web.
- **Crawlable without JavaScript**: a semantic static summary lives in `#root` with the name, projects, contact and CV links. A raw-HTML test protects it; React then replaces it with the interactive app.
- **Bilingual and accessible by construction**: one typed EN/FR copy source, synchronized `lang` and title, a French copy-leak test, skip link, focus states, reduced motion, 44 px primary controls (compact dock icons at 320 px), 44 px standalone email link, no dash glyphs in copy or as inline ornament, and layouts from 320px to desktop.
- **Keyboard command palette**: the header search trigger or `Ctrl K` / `⌘K` opens a native dialog that searches all 8 sections, 7 projects, copy-email / profile / language / theme actions and the 4 CV files with accent-insensitive filtering and in-place match highlighting, arrow/Home/End/Enter navigation, a polite result announcement and localized EN/FR labels. Results are a ruled ledger with the active row marked by a gold leading rule; it is keyboard-trapped, returns focus on close, prints hidden and adds no runtime dependency.
- **Two-lens selected work**: a hairline underline toggle switches the same projects between By problem (default) and By stack, using EN/FR `aria-pressed` buttons with 44px targets and keyboard support; on phones the label sits on its own ruled row above two equal-width tabs so neither option wraps. Ruled group labels sit inside the grid and the other-projects list; the full-width lead and 7/5 editorial spans stay intact, cards keep their expanded/selected state when regrouped, and print always uses the default problem grouping with the toggle hidden before restoring the screen choice.
- **The test suite is part of the product**: 840 checks across Chromium, Firefox, WebKit and mobile Chrome cover content, accessibility (including axe-core serious/critical scans in light and dark), keyboard navigation, responsive layout, SEO, security headers, print dossier, case-study screenshot viewer and mobile journeys. CI runs the Chromium suite; the four-profile suite runs locally before shipping (2 Chromium-only PDF checks skip on Firefox and WebKit).
- **No UI component library**: only React, React DOM and web-vitals at runtime. Tailwind CSS v4 compiles the utilities; the editorial layer is hand-written in `src/index.css`.

## Case studies

| Project | My contribution | Stack | Case study |
| --- | --- | --- | --- |
| **OdemLab** · Zorium | Backend business modules and order flow; web storefront and back-office, shared design system and purchase funnel. Mobile app and AI diagnosis were teammates' work. | Spring Boot, Next.js/React, PostgreSQL/Redis, GCP | [Case study](https://ahmedol0.github.io/#case-odemlab) |
| **ProcureFlow** | Full-stack: multi-tenant requests, approvals, budgets, tenant isolation and the AI copilot. | Java 25 LTS, Spring Boot 4.2.1, Angular 21, PostgreSQL/MongoDB, JWT | [Case study](https://ahmedol0.github.io/#case-procureflow) · [Repository](https://github.com/AhmedOL0/ProcureFlow) |
| **Smart Campus** | Mobile: QR room sheets, AR view, timetable, bookings, announcements and incidents across three roles. Team of four. | Flutter, Firebase/Firestore, ARCore/ARKit | [Case study](https://ahmedol0.github.io/#case-smart-campus) |

Three detailed case studies and four other projects are on the [live site](https://ahmedol0.github.io/#work). All seven have standalone EN/FR pages: [OdemLab](https://ahmedol0.github.io/work/odemlab/), [ProcureFlow](https://ahmedol0.github.io/work/procureflow/), [MediCare](https://ahmedol0.github.io/work/medicare/), [FitTrack](https://ahmedol0.github.io/work/fittrack/), [Smart Campus](https://ahmedol0.github.io/work/smart-campus/), [SmartSummarizer](https://ahmedol0.github.io/work/smart-summarizer/) and [Cane counting](https://ahmedol0.github.io/work/cane-counting/).

ProcureFlow's v0.1.0 is the tagged, unsigned release candidate (29 November 2026). The checklist is still unsigned, no newer candidate or tag exists, and main ([e19cfc2](https://github.com/AhmedOL0/ProcureFlow/commit/e19cfc2)) runs on Java 25 LTS and Spring Boot 4.2.1 with the post-tag hardening through 27 December 2026, including the jjwt/CVE-2026-142242 mitigation ([PR #142](https://github.com/AhmedOL0/ProcureFlow/pull/142)) and the tenant gate, test and dashboard polish ([PR #143](https://github.com/AhmedOL0/ProcureFlow/pull/143)), which is maintenance, not release signing; the last full CI verify passed on 27 December 2026 at e19cfc2 (250 integration and 187 unit/ArchUnit tests on the backend; 85 Vitest and 121 Playwright runs on the frontend). The QA-craft pass ([PR #125](https://github.com/AhmedOL0/ProcureFlow/pull/125)) and the error-contract and mutation evidence ([PR #126](https://github.com/AhmedOL0/ProcureFlow/pull/126)) rate automated quality CLEAN and recommend NO-GO for production: rollback, staging smoke, live provider proof and fresh performance evidence are still unverified.

## Quality gates

| Gate | What runs | Current |
| --- | --- | --- |
| Build | `tsc -b` and Vite production build | Pass |
| Lint | oxlint | Clean |
| E2E | Playwright across 4 profiles locally; Chromium in CI | 840 checks local (838 passed, 2 Chromium-only PDF checks skipped on Firefox/WebKit) |
| Axe | Serious/critical WCAG violations, light + dark + CV menu + open command palette | 0 |
| Lighthouse | Local run, desktop preset (2026-12-30) | 100/100/100/100 |
| Lighthouse | Local run, mobile simulated, EN (2026-12-30) | 88/100/100/100 |
| Lighthouse | Local run, mobile simulated, FR (2026-12-30) | 91/100/100/100 |
| SEO | hreflang en/fr/x-default, canonical per route, sitemap | Verified |

**About Lighthouse and axe:** a normal Chrome profile includes extensions such as Bubble, ad blockers and GitHub utilities. They can add seconds of third-party JavaScript and make the audit look much worse than the site. Measure in Incognito with extensions disabled, or use a clean CLI profile. The Lighthouse rows are the 2026-12-30 local runs against `vite preview` with Playwright Chromium; scores are performance / accessibility / best practices / SEO, and all three committed JSON reports include all four categories. Home mobile was run three times (88, 90, 88) and FR mobile three times (91, 93, 90); the committed reports are the medians (88 EN, 91 FR). Mobile performance varies with host load; earlier 2026-12-22 and 2026-12-06 runs measured 94 for both mobile pages. The JSON reports and the exact command are in [`portfolio-improvement/testing/lighthouse/`](portfolio-improvement/testing/lighthouse/). The post-fix live audit on 2026-12-13 measured mobile 95 and desktop 100 performance, with 100 accessibility/SEO in both profiles (mobile LCP 1.3 s, CLS 0.034; desktop LCP 0.7 s, CLS 0). The live score can vary with GitHub Pages TTFB. The axe scan runs in the Playwright accessibility spec against light, dark, the open CV menu and the ProcureFlow static page.

## Run locally

```sh
git clone https://github.com/AhmedOL0/AhmedOL0.github.io.git
cd AhmedOL0.github.io
npm ci
npm run dev
```

| Script | Purpose |
| --- | --- |
| `npm run dev` | Vite dev server |
| `npm run build` | Strict type-check and production build |
| `npm run lint` | oxlint |
| `npm run test:e2e` | Full e2e suite against the preview build |
| `npm run test:e2e:ui` | Playwright UI mode |

For the e2e suite, install the browsers, build, then run Playwright. The config starts `vite preview` automatically:

```sh
npx playwright install
npm run build
npx playwright test --workers=4
```

## Engineering decisions

<details>
<summary>Why these choices</summary>

- **Static fallback inside `#root`, not SSR**: GitHub Pages gives static hosting; the fallback serves crawlers and no-JS visitors with availability, experience, education, the primary CV path and selected work, while a raw-HTML test prevents regressions. React removes it only when the app mounts.
- **Failure states are designed, not default**: image-level skeletons and retry fallbacks, an AO portrait fallback, a four-card section skeleton on slow chunks, and an error boundary with reload and home actions.
- **Human signals over demo effects**: a personal About written as a path, an editorial colophon, serif metadata and no on-site test-count chorus; the magnetic cursor stays as the desktop signature interaction, and the ProcureFlow demo uses a custom frame and controls with a native no-JS fallback.
- **Print is a first-class surface**: the main page and static notes share one paper dossier layout: white stock, dark ink, A4 margins, a print-only masthead, expanded disclosures, localized canonical case-study URLs and hidden screen chrome. Print tests cover both themes and French URLs, and Chromium exports a bounded A4 PDF (6 pages).
- **Motion answers actions, not arrival**: no scroll-reveal entrances. Dialogs and the screenshot lightbox animate out as well as in, the theme switch crossfades the palette through a same-document View Transition, confirmations pulse once and the theme icon blur-crossfades. Reduced motion resets transforms and skips animations, including the theme switch.
- **Subtract before decorating**: no hero counters, no capability metric wall, one primary CV path, and a footer that states what analytics actually does.
- **Quality is a layer, not a footnote**: the stack has a dedicated Quality row (Playwright, JUnit 5, Testcontainers, ArchUnit, axe-core), and the OdemLab note names what the tests did not cover.
- **The architecture note has a companion gaps note**: `/work/odemlab/engineering-gaps/` records the closed contract gap (TypeScript API types generated from OpenAPI schemas, 52 DTOs, CI drift check), the ArchUnit layer/module blind spot, and Redis as shared state.
- **ProcureFlow names its release gates**: the case study says what I would close earlier (login throttling, invite-gated joins, backup/restore) and links the release readiness checklist.
- **Asymmetric Work grid, curated hierarchy**: the lead project spans the full grid, the next two alternate 7/5 spans, and the other four projects sit in a compact disclosure. No multi-select filters, no equal-weight grid: a two-state By problem / By stack lens regroups the same cards and rows under ruled labels while keeping the editorial spans.
- **Static French route and dedicated notes, no client router**: `/fr/` is a build-time French entry with French meta and a French no-JS fallback; the language toggle updates the URL. All seven projects have standalone case-study pages with hreflang. The SPA keeps one entry and code-splits below-fold sections.
- **One typed copy source**: `src/i18n-data.ts` drives the entire page. The language switch updates copy, `lang` and the document title; a test catches untranslated French.
- **Custom editorial layer instead of a component library**: fewer runtime dependencies and full control over responsive layout, focus states and the editorial visual language. The token and component contract is documented in [`DESIGN.md`](DESIGN.md).
- **Claims audited against the final CVs**: team contributions are labelled; unverified metrics, demos and screenshots stay out.
</details>

## Project structure

<details>
<summary>Show the tree</summary>

```text
src/
  components/     hero, work and case-study dialogs, command palette, experience, contact, dock
  lib/            platform shortcut detection and dialog-safe clipboard helper
  i18n-data.ts    EN/FR copy for every section
  i18n.tsx        language provider and switcher
  hooks.ts        theme View Transition, dialog exit, progress, active section, hash scroll, image state
  analytics.ts    GoatCounter events and web-vitals (idle-loaded)
  index.css       tokens, layout and the editorial styling layer
e2e/              Playwright specs (accessibility, content, mobile, navigation, notes, palette, performance, print, responsive, security, SEO, work-grouping)
public/           fonts, portraits, four CVs, static case-study pages and viewer script, portfolio.json, llms.txt, manifest
DESIGN.md         token, typography, motion and component contract
scripts/          OG image and README banner generators
index.html        metadata, preloads and the crawlable static summary
```

</details>

## Deployment

Pushes to `main` run `.github/workflows/deploy.yml`: type-check, lint, build, Chromium e2e suite, then publish `dist/` to GitHub Pages. Pull requests run the same build and e2e gates without deploying.

## Contact

- **Live**: [ahmedol0.github.io](https://ahmedol0.github.io)
- **Email**: [ahmedouarrali12@gmail.com](mailto:ahmedouarrali12@gmail.com)
- **LinkedIn**: [ahmed-ouarrali](https://www.linkedin.com/in/ahmed-ouarrali)
- **GitHub**: [AhmedOL0](https://github.com/AhmedOL0)
- **CV**: Full-Stack [EN](https://ahmedol0.github.io/assets/CV_Ahmed_Ouarrali_EN.pdf) / [FR](https://ahmedol0.github.io/assets/CV_Ahmed_Ouarrali_FR.pdf). QA Automation [EN](https://ahmedol0.github.io/assets/CV_Ahmed_Ouarrali_QA_EN.pdf) / [FR](https://ahmedol0.github.io/assets/CV_Ahmed_Ouarrali_QA_FR.pdf).

I'm looking for a **PFE internship (February-June 2027)** in backend or full-stack, in Morocco or Europe, on-site or remote. Test automation is part of how I ship, not a separate track.

---

<p align="center"><sub>Built with React 19, TypeScript, Vite and Tailwind CSS. Deployed on GitHub Pages.</sub></p>
