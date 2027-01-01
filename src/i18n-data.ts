import { createContext, useContext } from 'react';

export type Lang = 'en' | 'fr';
export const LANGS: { code: Lang; label: string; aria: string }[] = [
  { code: 'en', label: 'EN', aria: 'English' },
  { code: 'fr', label: 'FR', aria: 'Français' },
];

export type ProjectT = {
  title: string; year: string; kind: string; heading: string; lead: string;
  description: string; problem: string; highlight: string; result?: string; linkLabel?: string; linkHref?: string;
  stack: { area: string; tools: string }[];
  cardRole?: string; role?: string; architecture?: string; quality?: string; decisions?: string[]; differently?: string[]; differentlyHref?: string; links?: { label: string; href: string }[];
};

export type ProjectGalleryImageT = {
  src: string;
  width: number;
  height: number;
  alt: Record<Lang, string>;
  label: Record<Lang, string>;
};

export function thumbTitle(p: ProjectT): { pre: string; em: string; post: string } {
  const i = p.heading.indexOf(p.lead);
  if (i === -1 || !p.lead) return { pre: p.heading, em: '', post: '' };
  return { pre: p.heading.slice(0, i), em: p.lead, post: p.heading.slice(i + p.lead.length) };
}

export type JobT = { when: string; title: string; org: string; where?: string; points: string[]; tags: string[] };
type EduT = { years: string; title: string; school: string; desc: string; level: string };

export type CapabilityId = 'backend-ui' | 'workflows' | 'testing' | 'localization' | 'odemlab';
export type WorkGroupMode = 'stack' | 'problem';
export type WorkGroupKey = 'java-spring' | 'php-mysql' | 'flutter-firebase' | 'python-nlp' | 'esp8266-php' | 'concurrency' | 'fragmented' | 'course-pdfs' | 'line-counting';
type Capability = { id: CapabilityId; title: string; desc: string; details: string };
type TechCategory = { name: string; items: string[]; usedIn: { label: string; href: string }[] };

type Dict = {
  dir: 'ltr' | 'rtl';
  meta: { title: string; description: string; ogTitle: string; ogDescription: string; imageAlt: string };
  nav: { home: string; whatIDo: string; work: string; experience: string; education: string; behind: string; aboutMe: string; contact: string; skipToContent: string; langChanged: string };
  hero: { badge: string; title: string; lede: string; ledeShort: string; ctaWork: string; ctaContact: string; avail: string; alt: string };
  plate: { roleLabel: string; role: string; focusLabel: string; focus: string };
  whatIDo: {
    title: string; sub: string; showDetails: string; showLess: string; proofStack: string; capabilities: Capability[];
    odemlabAside: { ariaLabel: string; kicker: string; title: string; atLabel: string; atValue: string; teamLabel: string; teamValue: string; stackLabel: string; stackValue: string; linkLabel: string; noteLabel: string };
  };
  work: { title: string; sub: string; featured: string; otherTitle: string; groupByLabel: string; groupStack: string; groupProblem: string; groups: Record<WorkGroupKey, string>; showLess: string; showFewer: string; showMoreTags: string; walkthroughNote: string; notesSummary: string; problemLabel: string; approachLabel: string; outcomeLabel: string; decisionsLabel: string; differentlyLabel: string; stackLabel: string; stackAreaLabel: string; stackToolsLabel: string; caseStudyFacts: string; roleLabel: string; architectureLabel: string; qualityLabel: string; explore: string; close: string; discuss: string; screensLabel: string; galleryNote: string; previousProject: string; nextProject: string; previousScreen: string; nextScreen: string; enlarge: string; imageUnavailable: string; retryImage: string; projects: Record<ProjectId, ProjectT> };
  exp: { title: string; sub: string; latest: string; jobs: JobT[] };
  edu: { title: string; sub: string; entries: EduT[] };
  behind: { title: string; sub: string; layerLabel: string; stackLabel: string; usedInLabel: string; categories: TechCategory[] };
  aboutMe: { title: string; sub: string; role: string; body: string; currentlyLabel: string; currentlyBuilding: string; currentlyAfter: string; currentlyOpen: string; interests: string[]; langsTitle: string; langs: { l: string; lvl: string }[] };
  contact: {
    title: string; sub: string; subEm: string; subEnd: string;
    name: string; email: string; msg: string;
    send: string; sending: string; success: string; error: string;
    mailto: string;
    errors: { required: string; email: string };
    projectIntro: string; projectSubject: string;
    respondTime: string; retry: string;
    direct: string; emailSubject: string; linkedin: string; github: string; loc: string;
    briefStatus: string; briefPeriodLabel: string; briefPeriod: string; briefRolesLabel: string; briefRoles: string; briefLocationLabel: string; briefLocation: string; briefReplyLabel: string;
    copy: string; copied: string; copyEmail: string; privacy: string;
  };
  footer: { top: string; elsewhere: string; explore: string; built: string };
  print: { label: string; name: string; siteLabel: string };
  dock: { home: string; whatIDo: string; work: string; contact: string; contents: string; contentsTitle: string; contentsClose: string; lang: string; nav: string; footerNav: string; toggleLight: string; toggleDark: string; resume: string; cvFullStack: string; cvQA: string; linkedin: string; github: string; email: string; backToTop: string };
  palette: { label: string; open: string; placeholder: string; empty: string; sections: string; projects: string; actions: string; documents: string; copyEmail: string; emailCopied: string; openGithub: string; openLinkedin: string; switchToFr: string; switchToEn: string; results: string; hintMove: string; hintSelect: string; hintClose: string };
  error: { label: string; title: string; sub: string; refresh: string; home: string; still: string };
};

const tags = {
  odemlab: ['Java 21', 'Spring Boot', 'Next.js', 'React', 'TypeScript', 'PostgreSQL', 'Redis', 'Flyway', 'OpenAPI', 'Docker', 'Google Cloud Run', 'GitHub Actions'],
  procure: ['Java 25 LTS', 'Spring Boot 4.2.1', 'Angular 21', 'TypeScript', 'PostgreSQL', 'MongoDB', 'Flyway', 'Playwright', 'Docker', 'Groq'],
  med: ['PHP', 'Laravel', 'MySQL', 'JavaScript', 'Bootstrap'],
  fit: ['Spring Boot', 'Next.js', 'React', 'TypeScript', 'Tailwind CSS', 'MySQL', 'Docker'],
  campus: ['Flutter', 'Dart', 'Firebase', 'Firestore', 'Riverpod', 'ARCore/ARKit', 'QR Scanner'],
  sum: ['Python', 'Flask', 'PyTorch', 'CamemBERT', 'spaCy', 'Groq'],
  iot: ['ESP8266', 'VL53L0X', 'PHP', 'MySQL'],
};

const en: Dict = {
  dir: 'ltr',
  meta: {
    title: 'Ahmed Ouarrali | Java / Spring Boot Full-Stack Engineer',
    description: 'Ahmed Ouarrali, Java / Spring Boot full-stack engineer. PFE internship, Feb-Jun 2027. Case studies: OdemLab, ProcureFlow, Smart Campus.',
    ogTitle: 'Ahmed Ouarrali | Java / Spring Boot Full-Stack Engineer',
    ogDescription: 'Java / Spring Boot full-stack engineer. Case studies: OdemLab, ProcureFlow, Smart Campus. Open to a final-year engineering internship (PFE), Feb-Jun 2027.',
    imageAlt: 'Ahmed Ouarrali, Full-Stack Software Engineer portfolio preview',
  },
  nav: { home: 'Home', whatIDo: 'What I Do', work: 'Work', experience: 'Experience', education: 'Education', behind: 'Tech Stack', aboutMe: 'About me', contact: 'Contact', skipToContent: 'Skip to content', langChanged: 'Language changed to English' },
  hero: {
    badge: 'Open to a final-year engineering internship (PFE)', title: 'I build Java backends and the screens that use them.',
    lede: 'I\'m Ahmed Ouarrali. I work mainly with Java and Spring Boot, building APIs, permissions and transactional workflows, and I develop the Angular, React or Next.js screens that use them, with attention to tenant isolation and failure-path tests. I\'m looking for a final-year internship (PFE), Feb-Jun 2027.',
    ledeShort: 'I\'m Ahmed Ouarrali. Java and Spring Boot backends, Angular and React frontends. Looking for a PFE, Feb-Jun 2027.',
    ctaWork: 'See the projects', ctaContact: 'Discuss a PFE',
    avail: 'PFE 2027 \u00b7 Morocco or Europe \u00b7 on-site or remote', alt: 'Portrait of Ahmed Ouarrali',
  },
  plate: {
    roleLabel: 'BUILD', role: 'ProcureFlow v0.1.0 RC',
    focusLabel: 'FOCUS', focus: 'Tenant isolation, transactions, failure-path tests',
  },
  whatIDo: {
    title: 'What I do',
    sub: 'Backend work, and the screens that use it. I build Spring Boot services and the Angular, React or Next.js interfaces that call them. Some of that work is private; the case studies show what I can share.',
    showDetails: 'Details', showLess: 'Less',
    proofStack: 'Stack',
    capabilities: [
      { id: 'backend-ui', title: 'Build the backend and the interface', desc: 'I build the backend, the database and the interface that uses it. ProcureFlow: 12 modules, 118 HTTP endpoints, 35 JPA entities, 23 migrations.', details: 'Java, Spring Boot, Angular/React, PostgreSQL, Flyway, OpenAPI-generated types, Docker.' },
      { id: 'workflows', title: 'Make approvals and budgets clear', desc: 'Approvals, budgets and permissions are part of the product, not just admin screens. I design the states and the copy so a user can see what is blocked and why.', details: 'Stepped approvals, budget reservation, 404 tenant isolation, keyboard and focus states, WCAG 2.2, reduced motion.' },
      { id: 'testing', title: 'Test the paths that matter', desc: 'Money, permissions and retries are where bugs get expensive. I test the races, not only the happy path.', details: 'Pessimistic locks, idempotency keys, 409 on overspend, 250 integration tests, 187 unit/ArchUnit tests (27 Dec 2026 full verify at e19cfc2), Playwright.' },
      { id: 'localization', title: 'Keep English and French in sync', desc: 'One typed copy source, two URLs, one test that catches untranslated French. The language toggle changes the URL, not just the state.', details: 'Typed EN/FR dictionary, `/` and `/fr/`, hreflang and canonical URLs, French copy-leak test.' },
      { id: 'odemlab', title: 'Build the order flow end to end', desc: 'At Zorium I worked on OdemLab, a private skincare commerce platform, with three other developers. I built the Spring Boot order flow: server-side pricing, explicit states, and idempotency. I also worked on the Next.js/React storefront and back office, the shared design system and the purchase funnel.', details: 'Java 21, Spring Boot, Next.js/React, PostgreSQL/Redis, Flyway, OpenAPI. Frontend TypeScript API types are generated from OpenAPI schemas (52 DTOs) and checked in CI; email delivery is triggered by PostgreSQL NOTIFY/LISTEN; seeded back-office audits run nightly.' },
    ],
    odemlabAside: {
      ariaLabel: 'OdemLab at a glance',
      kicker: 'Private team project',
      title: 'OdemLab',
      atLabel: 'At',
      atValue: 'Zorium, 2026',
      teamLabel: 'Team',
      teamValue: 'Four developers',
      stackLabel: 'Stack',
      stackValue: 'Spring Boot, Next.js/React, PostgreSQL/Redis, Flyway',
      linkLabel: 'Read the case study',
      noteLabel: 'Engineering note',
    },
  },
  work: {
    title: 'Selected work',
    sub: 'Projects I can walk you through. Three detailed case studies, plus four shorter project pages.',
    featured: 'Featured case study', otherTitle: 'More projects',
    groupByLabel: 'Group selected work by', groupStack: 'By stack', groupProblem: 'By problem',
    groups: {
      'java-spring': 'Java / Spring Boot', 'php-mysql': 'PHP / MySQL', 'flutter-firebase': 'Flutter / Firebase', 'python-nlp': 'Python / NLP',
      'esp8266-php': 'ESP8266 / PHP dashboard',
      concurrency: 'Correctness under concurrency', fragmented: 'Fragmented information and workflows', 'course-pdfs': 'Dense course PDFs', 'line-counting': 'Manual production-line counting',
    },
    showLess: 'show less', showFewer: 'Show fewer tags', showMoreTags: 'Show {count} more tags',
    walkthroughNote: 'Some of this work is private. I\'m happy to walk through the code, the screens or the trade-offs on a call.',
    notesSummary: 'Technical notes', problemLabel: 'Problem', approachLabel: 'Approach', outcomeLabel: 'What shipped', decisionsLabel: 'Choices', differentlyLabel: 'What I\'d do differently',
    stackLabel: 'Technology stack', stackAreaLabel: 'Area', stackToolsLabel: 'Tools and methods', caseStudyFacts: 'Facts and sources',
    roleLabel: 'My role', architectureLabel: 'Architecture', qualityLabel: 'Quality and tests',
    explore: 'Open the case study', close: 'Close', discuss: 'Talk about this project', screensLabel: 'Screens', galleryNote: 'Captured between October and December 2026. Some UI details may have changed since.',
    previousProject: 'Previous project', nextProject: 'Next project', previousScreen: 'Previous screen', nextScreen: 'Next screen', enlarge: 'Enlarge screen', imageUnavailable: 'Preview unavailable', retryImage: 'Retry image',
    projects: {
      odemlab: { title: 'OdemLab: skincare commerce platform', year: '2026', kind: 'Team of 4, private repo', heading: 'OdemLab', lead: 'd',
        cardRole: 'Backend modules, web and order flow',
        description: 'Team-of-four skincare commerce platform with AI diagnosis and a React Native storefront. I built the backend business modules, web storefront/back-office, order flow, shared design system and purchase funnel.',
        problem: 'A skincare storefront needed an order flow that priced every order on the server, blocked duplicate submissions and let long operations such as checkout, import and the mobile scan be cancelled. Admin notifications also had to deliver email immediately and stay in sync across browser tabs.',
        highlight: 'Orders are priced server-side, guarded by a state machine and idempotency: clients cannot change an amount and duplicate orders are blocked. Frontend TypeScript API types are generated from OpenAPI schemas (52 DTOs) and CI fails on any drift.',
        result: 'Flyway migrations replay from an empty database, with a duplicate-version test. Admin notifications deliver email immediately when PostgreSQL NOTIFY/LISTEN signals wake the listener, and stay in sync across browser tabs.',
        stack: [
          { area: 'Backend', tools: 'Java 21, Spring Boot modular monolith, PostgreSQL, Redis, Flyway, PostgreSQL NOTIFY/LISTEN' },
          { area: 'Web and contract', tools: 'Next.js, React, TypeScript API types generated from OpenAPI schemas (52 DTOs), shared design system' },
          { area: 'Delivery and tests', tools: 'Docker, Google Cloud Run, GitHub Actions, Testcontainers, Playwright, nightly seeded back-office audits' },
        ],
        role: 'Backend and web. I built the business modules and order flow, plus the web storefront/back-office, shared design system and purchase funnel. The AI diagnosis and React Native app were teammates\u2019 work.',
        architecture: 'Spring Boot modular monolith, Next.js/React web, PostgreSQL/Redis, TypeScript API types generated from OpenAPI schemas and checked in CI, Flyway, Google Cloud Run.',
        quality: 'Server-side pricing, order state machine and idempotency; order services split under characterization tests (each 800 lines or fewer); TypeScript API types generated from OpenAPI schemas (52 DTOs) with a CI drift check; Flyway replay and duplicate-version protection; seeded back-office audits with no blocking violation.',
        links: [{ label: 'Engineering gaps', href: '/work/odemlab/engineering-gaps/' }],
        linkHref: '/work/odemlab/', linkLabel: 'Architecture note' },
      procure: { title: 'ProcureFlow: B2B procurement platform', year: '2026', kind: 'Full-stack, Spring Boot and Angular', heading: 'ProcureFlow', lead: 'F',
        cardRole: 'Requests, approvals, budgets and AI copilot',
        description: 'A multi-tenant B2B procurement platform: requests, approvals, suppliers, orders, invoices and budgets. Requests move through a stepped approval workflow with bounded delegation, and budget is reserved atomically on approval.',
        problem: 'A multi-tenant B2B procurement platform had to move requests through stepped approvals with bounded delegation and reserve budget at the moment of approval, without exposing another tenant\'s data. Amounts, budget holds and mixed-currency totals had to stay correct under concurrent requests.',
        highlight: 'Multi-tenant isolation: cross-tenant access answers 404, never 403. Amounts are recomputed server-side with idempotency keys, and frontend types are generated from the API contract.',
        result: 'JWT refresh-token rotation, a bilingual FR/EN interface, and an AI copilot behind a provider port. The copilot is disabled by default; there is no live provider proof yet.',
        stack: [
          { area: 'Backend', tools: 'Java 25 LTS, Spring Boot 4.2.1 modular monolith, PostgreSQL, MongoDB, Flyway, pessimistic locks, idempotency keys, JWT with refresh-token rotation' },
          { area: 'Frontend and contract', tools: 'Angular 21, TypeScript types generated from OpenAPI and checked in CI, bilingual FR/EN interface' },
          { area: 'Quality and delivery', tools: 'Docker, JUnit 5 integration tests, ArchUnit, two-thread race tests, PIT mutation testing, Vitest, Playwright' },
          { area: 'AI copilot', tools: 'Provider port behind a toggle, disabled by default; no live provider proof yet' },
        ],
        role: 'Solo full-stack, 52 days, 415 non-Dependabot commits (442 total). Multi-tenant procurement workflows, approvals, budgets, data isolation and the AI copilot.',
        architecture: 'Spring Boot 4.2.1 modular monolith on Java 25 LTS, Angular 21 SPA, PostgreSQL/MongoDB, Flyway, short-lived JWT with rotation, Docker.',
        quality: '250 integration tests + 187 unit/ArchUnit (27 Dec 2026 full backend verify at e19cfc2); 92.3% line / 75.1% branch (CI JaCoCo artifact: 92.29% / 75.10%); PIT 99% (100 of 101 mutants killed, not re-run in the December pass); 85 Vitest and 121 Playwright runs (27 Dec frontend CI); 18 two-thread race tests across 12 IT classes. Tenant isolation, atomic budget reservation, automated module-boundary checks.',
        decisions: [
          'Tenant isolation first: cross-tenant access returns 404, never 403.',
          'Budget reservation inside the approval transaction, with a 409 on overspend.',
          'OpenAPI types generated and checked in CI; drift fails the build.',
          'Server-side totals: spend analytics come from server aggregates. One currency leads with a primary row; mixed currencies stay in a per-currency table.',
        ],
        differently: [
          'I built the functional surface before closing the abuse cases and the operational proof. The audit found no login throttling, an open workspace join by slug, unpaginated lists, no backup/restore and no account suspension. I fixed them, but the order was wrong.',
          'v0.1.0 is the tagged, unsigned release candidate (29 November 2026). The checklist is still unsigned and no newer candidate or tag exists. The QA-craft pass rates automated quality CLEAN and recommends NO-GO for production, because rollback, staging smoke, live provider proof and fresh performance evidence remain unverified. Main at e19cfc2 runs on Java 25 LTS and Spring Boot 4.2.1 and carries the post-tag hardening through 27 December 2026, including the jjwt/CVE-2026-142242 mitigation (PR #142) and the tenant gate, test and dashboard polish (PR #143); that is maintenance, not release signing. The last full CI verify was 27 December 2026 at e19cfc2. The screenshots and demo capture the 14 December 2026 UI.',
        ],
        differentlyHref: 'https://github.com/AhmedOL0/ProcureFlow/blob/main/docs/audit/case-study-facts.md',
        links: [
          { label: 'Repository', href: 'https://github.com/AhmedOL0/ProcureFlow' },
          { label: 'Facts and sources', href: 'https://github.com/AhmedOL0/ProcureFlow/blob/main/docs/audit/case-study-facts.md' },
          { label: 'Backend CI', href: 'https://github.com/AhmedOL0/ProcureFlow/actions/runs/52139948742' },
          { label: 'Tag v0.1.0 · 29 Nov 2026', href: 'https://github.com/AhmedOL0/ProcureFlow/releases/tag/v0.1.0' },
        ],
        linkLabel: 'Read the case study', linkHref: '/work/procureflow/' },
      med: { title: 'MediCare: clinic management platform', year: '2025', kind: 'Internship, full-stack', heading: 'MediCare', lead: 'Care',
        cardRole: 'Booking, schedules, patient records',
        description: 'A clinic management platform with specialty search, online booking, schedules and patient records. Three role spaces: patient, doctor and admin.',
        problem: 'A clinic needed one workflow for specialty search, online booking, doctor schedules and patient records, split across patient, doctor and admin spaces. A slot could look free while two requests were in flight, so the booking path had to check availability at write time.',
        highlight: 'Separate spaces for patients, doctors and admins, with slot checks that prevent double bookings at write time.',
        result: 'Specialty search, online booking and patient records in one workflow.',
        stack: [
          { area: 'Backend', tools: 'PHP, Laravel, MySQL' },
          { area: 'Interface', tools: 'JavaScript, Bootstrap, three role-specific spaces for patients, doctors and administrators' },
          { area: 'Booking rules', tools: 'One appointment model read by three views, server-side slot check that rejects double bookings at write time' },
        ],
        linkHref: '/work/medicare/', linkLabel: 'Read the case study' },
      fit: { title: 'FitTrack: training platform', year: '2025', kind: 'Team of 2, full-stack', heading: 'FitTrack', lead: 'i',
        cardRole: 'Programmes, health profile, admin',
        description: 'A personal fitness web app for training programmes, sessions and performance logs, with a health profile (BMI, daily energy), exercise library and admin area.',
        problem: 'Personal fitness tools often split planning, logging and health data across screens that do not share a model. FitTrack had to keep the programme, the session and the performance log on one path, with a health profile and an exercise library an admin could maintain.',
        highlight: 'Programme and session flows, health metrics and a full admin area for the exercise library.',
        result: 'Admin area plus a personal health profile with BMI and daily energy.',
        role: 'Full-stack. Programmes, sessions, performance logs, health profile, exercise library and admin area.',
        architecture: 'Spring Boot, Next.js/React, MySQL, Docker.',
        stack: [
          { area: 'Backend', tools: 'Spring Boot' },
          { area: 'Frontend', tools: 'Next.js, React, TypeScript, Tailwind CSS' },
          { area: 'Data and delivery', tools: 'MySQL, Docker' },
          { area: 'Product model', tools: 'Programme, session and performance-log chain; BMI and daily energy next to the training data; admin-maintained exercise library' },
        ],
        linkHref: '/work/fittrack/', linkLabel: 'Read the case study' },
      campus: { title: 'Smart Campus Companion', year: '2026', kind: 'Team of 4, Flutter', heading: 'Campus', lead: 'a',
        cardRole: 'QR rooms, AR view, bookings',
        description: 'A Flutter campus app: scan QR codes on room doors to open a room sheet with capacity and equipment, plus an AR view. Timetable, bookings, moderated announcements and incident reports across three roles.',
        problem: 'Campus information is usually spread across timetables, PDFs, signs and group chats. The project asked what changes if the room itself is the entry point: scan the QR code on the door, see capacity and equipment, then book, report or read announcements, with moderation in the flow.',
        highlight: 'QR-to-room sheet with an AR view; timetable, bookings, moderated announcements and incident reports across three roles.',
        result: 'Three role spaces; QR room sheets and an AR view.',
        role: 'Mobile. QR room sheets, AR view, timetable, bookings, moderated announcements and incident reports across three roles.',
        architecture: 'Flutter, Firebase/Firestore, Riverpod, ARCore/ARKit.',
        stack: [
          { area: 'Mobile', tools: 'Flutter, Dart, Riverpod' },
          { area: 'Data and services', tools: 'Firebase, Firestore' },
          { area: 'Room entry', tools: 'QR scanner on room doors, AR view, ARCore/ARKit' },
          { area: 'Moderation', tools: 'Moderated announcements, incident reports, three-role access' },
        ],
        linkHref: '/work/smart-campus/', linkLabel: 'Read the case study' },
      sum: { title: 'SmartSummarizer', year: '2025', kind: 'Team of 4, NLP', heading: 'Summarizer', lead: 'u',
        cardRole: 'Summaries, quizzes, mind maps',
        description: 'A team project that turns course PDFs into study tools: summaries, audio, quizzes and mind maps using CamemBERT and Groq.',
        problem: 'A course PDF is a poor study surface: long, hard to scan and unable to turn itself into practice. The project asked whether one source could produce several study formats (summaries, audio, quizzes and mind maps) without the student rebuilding the material by hand.',
        highlight: 'PDFs become summaries and quizzes through CamemBERT extraction and Groq generation.',
        result: 'Team-built NLP study tool with summaries, quiz and mind-map outputs.',
        stack: [
          { area: 'Pipeline', tools: 'Python, Flask, PDF ingestion into summaries, audio, quizzes and mind maps' },
          { area: 'Extraction', tools: 'PyTorch, CamemBERT, spaCy' },
          { area: 'Generation', tools: 'Groq, kept as a separate stage from extraction' },
        ],
        linkHref: '/work/smart-summarizer/', linkLabel: 'Read the case study' },
      iot: { title: 'Cane counting system', year: '2024 · DUT thesis', kind: 'Embedded, final-year project', heading: 'IoT', lead: 'T',
        cardRole: 'Laser sensing, firmware, dashboard',
        description: 'An ESP8266 counting system using a laser sensor to count canes on a production line, with an OLED display and Wi-Fi dashboard.',
        problem: 'Manual counting on a production line is repetitive and easy to lose. The brief asked for a small local device that could count canes as they pass, show the count where the operator stands, and publish it to a dashboard over Wi-Fi while keeping the local counter as the source of truth.',
        highlight: 'Laser sensing with on-device counting and a Wi-Fi dashboard.',
        result: 'Production-line prototype with OLED display and a PHP/MySQL dashboard.',
        stack: [
          { area: 'Sensing and firmware', tools: 'ESP8266, VL53L0X laser sensor, on-device counting' },
          { area: 'Line display', tools: 'OLED display readout at the line' },
          { area: 'Dashboard', tools: 'Wi-Fi link, PHP, MySQL; dashboard as a readout' },
        ],
        linkHref: '/work/cane-counting/', linkLabel: 'Read the case study' },
    },
  },
  exp: {
    title: 'Experience', sub: 'The roles I\'ve held, from QA automation to full-stack development.', latest: 'Latest role',
    jobs: [
      { when: 'JUN-SEP 2026 · AGADIR, ON-SITE', title: 'End-of-year internship (PFA): Full-Stack Developer', org: 'Zorium, Technoparc Agadir', where: 'OdemLab platform, team of four',
        tags: ['Java 21', 'Spring Boot', 'PostgreSQL', 'Redis', 'Next.js', 'React', 'TypeScript', 'Docker', 'Google Cloud Run', 'GitHub Actions'],
        points: ['Backend business modules, especially orders: server-side pricing, state machine and idempotency.', 'Storefront and back-office: catalogue, product page and admin screens; TypeScript API types generated from OpenAPI schemas (52 DTOs) with a CI drift check; shared design system and purchase funnel.', 'Admin notifications with batched delivery, per-recipient read state and immediate email delivery triggered by PostgreSQL NOTIFY/LISTEN; Flyway migrations replayable from an empty database.', 'Long operations (payment, import, scan) cancellable with a clear slow status.'] },
      { when: 'JUL-SEP 2025 · REMOTE', title: 'Full-Stack Developer Intern', org: 'MOUSSA SOFT, Agadir',
        tags: ['PHP', 'Laravel', 'MySQL', 'JavaScript', 'Bootstrap'],
        points: ['Built MediCare: specialty search, online booking, schedules and patient records; three roles with slot checks that prevent double bookings.'] },
      { when: 'MAR-JUN 2024 · AGADIR, ON-SITE', title: 'End-of-study internship (DUT): Embedded Developer', org: 'MOUSSA SOFT, Agadir',
        tags: ['ESP8266', 'VL53L0X', 'PHP', 'MySQL'],
        points: ['Built a cane counting system with ESP8266 + laser sensor, OLED display and a PHP/MySQL Wi-Fi dashboard.'] },
      { when: 'JUN-AUG 2023', title: 'QA Automation Intern', org: 'Univers Architecture Maroc',
        tags: ['Python', 'Selenium', 'ChromeDriver', 'Page Objects'],
        points: ['Replaced manual tests with Selenium suites replayed on every release, one change point per UI change.'] },
    ],
  },
  edu: {
    title: 'Education', sub: 'The two programs behind the work. What I studied, and what it changed.',
    entries: [
      { years: '2024-Present', title: 'Engineering Cycle, Software Engineering', school: 'ENSIASD, Ibn Zohr University, Taroudant', desc: 'Artificial intelligence, data science, software architecture.', level: 'BAC+5' },
      { years: '2022-2024 · With honors', title: 'DUT, Embedded Computer Engineering', school: 'EST Oujda, École Supérieure de Technologie', desc: 'Embedded systems, IoT, firmware: ESP32/ESP8266, Arduino, Raspberry Pi. Thesis: laser-based cane counting system.', level: 'BAC+2' },
    ],
  },
  behind: {
    title: 'Core stack',
    sub: 'The tools I reach for. Those I use most; the CV has the longer list.',
    layerLabel: 'Layer', stackLabel: 'Stack', usedInLabel: 'Used in',
    categories: [
      { name: 'Backend', items: ['Java', 'Spring Boot', 'Spring Security', 'PostgreSQL', 'Flyway', 'OpenAPI'], usedIn: [
        { label: 'OdemLab', href: '#work-odemlab' }, { label: 'ProcureFlow', href: '#work-procure' },
      ] },
      { name: 'Frontend', items: ['Angular', 'React', 'Next.js', 'TypeScript'], usedIn: [
        { label: 'OdemLab', href: '#work-odemlab' }, { label: 'ProcureFlow', href: '#work-procure' },
      ] },
      { name: 'Quality', items: ['Playwright', 'JUnit 5', 'Testcontainers', 'ArchUnit', 'axe-core'], usedIn: [
        { label: 'OdemLab', href: '#work-odemlab' }, { label: 'ProcureFlow', href: '#work-procure' }, { label: 'Portfolio', href: '#top' },
      ] },
      { name: 'Delivery', items: ['Docker', 'GitHub Actions'], usedIn: [
        { label: 'OdemLab', href: '#work-odemlab' }, { label: 'ProcureFlow', href: '#work-procure' }, { label: 'Portfolio', href: '#top' },
      ] },
    ],
  },
  aboutMe: {
    title: 'About me',
    sub: 'How I got here, in short.',
    role: 'Engineering student, full-stack developer',
    body: 'I started with embedded systems: sensors, firmware, a cane-counting device for my DUT thesis. That is where I learned that a product is only as good as the parts you cannot see. I moved to backend for the same reason: orders, permissions, migrations and failure states are where the real decisions live. I still care about the interface, but I start with the system behind it.',
    currentlyLabel: 'Currently', currentlyBuilding: 'improving', currentlyAfter: '(Java 25 LTS / Spring Boot 4.2.1) after its v0.1.0 release candidate: test reliability, API error handling and release readiness', currentlyOpen: 'Open for a PFE internship, February-June 2027.',
    interests: ['Martial arts and gym training', 'Public GitHub projects'],
    langsTitle: 'Languages',
    langs: [{ l: 'Arabic', lvl: 'native' }, { l: 'French', lvl: 'professional' }, { l: 'English', lvl: 'professional' }],
  },
  contact: {
    title: 'Let\'s talk about your PFE.',
    sub: 'Looking for a ', subEm: 'PFE internship', subEnd: ', backend or full-stack, Morocco or Europe, on-site or remote. I usually reply within a day.',
    name: 'Your name', email: 'Email address',
    msg: 'Project details', send: 'Send message', sending: 'Sending…',
    success: '\u2713 Message sent. I\'ll get back to you soon.', error: '\u2717 Something went wrong. Try emailing me directly.',
    mailto: '\u2713 Your email app is opening with the message ready to send.',
    errors: { required: 'Please fill out this field.', email: 'Enter a valid email address.' },
    projectIntro: 'I\u2019d like to discuss {project}.', projectSubject: 'Portfolio contact: {project}',
    respondTime: 'Typically respond within 24 hours',
    retry: 'Try again',
    direct: 'Direct email', emailSubject: 'PFE 2027 internship enquiry', loc: 'Morocco', linkedin: 'LinkedIn', github: 'GitHub',
    briefStatus: 'OPEN FOR PFE · 2027', briefPeriodLabel: 'Period', briefPeriod: 'Feb-Jun 2027', briefRolesLabel: 'Roles', briefRoles: 'Backend · Full-stack', briefLocationLabel: 'Location', briefLocation: 'Morocco · open to Europe · on-site or remote', briefReplyLabel: 'Reply',
    copy: 'Copy', copied: 'Copied', copyEmail: 'Copy email address',
    privacy: 'Contact form via Web3Forms, GoatCounter page views and performance/error events, no cookies or advertising trackers.',
  },
  footer: { top: 'Top', elsewhere: 'Elsewhere', explore: 'Explore', built: 'Built in Morocco, last updated December 2026, GoatCounter page views + performance/error events, no cookies or ad trackers' },
  print: { label: 'Portfolio dossier', name: 'Ahmed Ouarrali', siteLabel: 'Site' },
  dock: { home: 'Home', whatIDo: 'What I Do', work: 'Work', contact: 'Contact', contents: 'Table of contents', contentsTitle: 'Contents', contentsClose: 'Close contents', lang: 'Language', nav: 'Quick navigation', footerNav: 'Footer navigation', toggleLight: 'Switch to light mode', toggleDark: 'Switch to dark mode', resume: 'Résumé', cvFullStack: 'Full-Stack CV', cvQA: 'QA Automation CV', linkedin: 'LinkedIn', github: 'GitHub', email: 'Email', backToTop: 'Back to top' },
  palette: {
    label: 'Command palette', open: 'Open command palette', placeholder: 'Search sections, projects and actions',
    empty: 'No matching results.', sections: 'Sections', projects: 'Projects', actions: 'Actions', documents: 'CV files',
    copyEmail: 'Copy email address', emailCopied: 'Email copied', openGithub: 'Open GitHub profile', openLinkedin: 'Open LinkedIn profile',
    switchToFr: 'Switch to French', switchToEn: 'Switch to English', results: 'Results: {count}',
    hintMove: 'Navigate', hintSelect: 'Select', hintClose: 'Close',
  },
  error: {
    label: 'Error', title: 'This page hit a problem.',
    sub: 'Reloading usually fixes it. If not, email me and I\'ll take a look.',
    refresh: 'Reload the page', home: 'Back to homepage',
    still: 'Still stuck? Email me:',
  },
};

const fr: Dict = {
  dir: 'ltr',
  meta: {
    title: 'Ahmed Ouarrali | Ing\u00e9nieur Full-Stack Java / Spring Boot',
    description: 'Ahmed Ouarrali, ing\u00e9nieur full-stack Java / Spring Boot. Stage PFE, f\u00e9vrier-juin 2027. \u00c9tudes de cas : OdemLab, ProcureFlow, Smart Campus.',
    ogTitle: 'Ahmed Ouarrali | Ing\u00e9nieur Full-Stack Java / Spring Boot',
    ogDescription: 'Ing\u00e9nieur full-stack Java / Spring Boot. \u00c9tudes de cas : OdemLab, ProcureFlow, Smart Campus. Stage PFE, f\u00e9vrier-juin 2027.',
    imageAlt: 'Ahmed Ouarrali, ing\u00e9nieur full-stack Java / Spring Boot, aper\u00e7u du portfolio',
  },
  nav: { home: 'Accueil', whatIDo: 'Ce que je fais', work: 'Projets', experience: 'Parcours', education: 'Formation', behind: 'Technologies', aboutMe: 'Profil', contact: 'Contact', skipToContent: 'Aller au contenu', langChanged: 'Langue changée en français' },
  hero: {
    badge: 'Recherche stage de fin d\u2019\u00e9tudes (PFE)', title: 'Je construis des backends Java et les \u00e9crans qui les utilisent.',
    lede: 'Je suis Ahmed Ouarrali. Je travaille surtout avec Java et Spring Boot, sur les API, les permissions et les workflows transactionnels, et je d\u00e9veloppe les \u00e9crans Angular, React ou Next.js qui les utilisent, avec une attention particuli\u00e8re \u00e0 l\u2019isolation des tenants et aux tests des cas d\u2019\u00e9chec. Je cherche un stage de fin d\u2019\u00e9tudes (PFE), f\u00e9vrier-juin 2027.',
    ledeShort: 'Je suis Ahmed Ouarrali. Backends Java et Spring Boot, frontends Angular et React. Stage PFE, f\u00e9vrier-juin 2027.',
    ctaWork: 'Voir les projets', ctaContact: 'Parler de votre PFE',
    avail: 'PFE 2027 \u00b7 Maroc ou Europe \u00b7 sur site ou \u00e0 distance', alt: 'Portrait d\u2019Ahmed Ouarrali',
  },
  plate: {
    roleLabel: 'PROJET', role: 'ProcureFlow v0.1.0 RC',
    focusLabel: 'FOCUS', focus: 'Isolation des tenants, transactions, cas d\u2019\u00e9chec',
  },
  whatIDo: {
    title: 'Ce que je fais',
    sub: 'Le backend, et les \u00e9crans qui l\u2019utilisent. Je construis des services Spring Boot et les interfaces Angular, React ou Next.js qui les appellent. Une partie de ce travail est priv\u00e9e ; les \u00e9tudes de cas montrent ce que je peux partager.',
    showDetails: 'D\u00e9tails', showLess: 'Moins',
    proofStack: 'Stack',
    capabilities: [
      { id: 'backend-ui', title: 'Construire le backend et l\u2019interface', desc: 'Je construis le backend, la base et l\u2019interface qui les utilise. ProcureFlow : 12 modules, 118 endpoints HTTP, 35 entit\u00e9s JPA, 23 migrations.', details: 'Java, Spring Boot, Angular/React, PostgreSQL, Flyway, types g\u00e9n\u00e9r\u00e9s depuis OpenAPI, Docker.' },
      { id: 'workflows', title: 'Clarifier les approbations et les budgets', desc: 'Les approbations, les budgets et les permissions font partie du produit, pas seulement de l\u2019administration. Je con\u00e7ois les \u00e9tats et les textes pour qu\u2019un utilisateur voie ce qui bloque et pourquoi.', details: 'Approbations \u00e0 paliers, r\u00e9servation budg\u00e9taire, isolation des tenants en 404, clavier et focus, WCAG 2.2, r\u00e9duction des animations.' },
      { id: 'testing', title: 'Tester les chemins qui comptent', desc: 'L\u2019argent, les permissions et les nouvelles tentatives sont les endroits o\u00f9 les bugs co\u00fbtent cher. Je teste les conditions de concurrence, pas seulement le chemin nominal.', details: 'Verrous pessimistes, cl\u00e9s d\u2019idempotence, 409 en cas de d\u00e9passement, 250 tests d\u2019int\u00e9gration, 187 tests unitaires/ArchUnit (v\u00e9rification compl\u00e8te du 27 d\u00e9cembre 2026 \u00e0 e19cfc2), Playwright.' },
      { id: 'localization', title: 'Garder l\u2019anglais et le fran\u00e7ais align\u00e9s', desc: 'Une source de textes typ\u00e9e, deux URLs, un test qui d\u00e9tecte le fran\u00e7ais non traduit. Le s\u00e9lecteur de langue change l\u2019URL, pas seulement l\u2019\u00e9tat.', details: 'Dictionnaire EN/FR typ\u00e9, `/` et `/fr/`, hreflang et canonical, test de fuite de fran\u00e7ais.' },
      { id: 'odemlab', title: 'Construire le flux de commande de bout en bout', desc: 'Chez Zorium, j\u2019ai travaill\u00e9 sur OdemLab, une plateforme priv\u00e9e d\u2019e-commerce cosm\u00e9tique, avec trois autres d\u00e9veloppeurs. J\u2019ai construit le flux de commande Spring Boot : tarification c\u00f4t\u00e9 serveur, \u00e9tats explicites et idempotence. J\u2019ai aussi travaill\u00e9 sur la vitrine et le back-office Next.js/React, le syst\u00e8me de design partag\u00e9 et le tunnel d\u2019achat.', details: 'Java 21, Spring Boot, Next.js/React, PostgreSQL/Redis, Flyway, OpenAPI. Les types d\u2019API TypeScript du frontend sont g\u00e9n\u00e9r\u00e9s depuis les sch\u00e9mas OpenAPI (52 DTO) et v\u00e9rifi\u00e9s en CI ; la livraison des e-mails est d\u00e9clench\u00e9e par PostgreSQL NOTIFY/LISTEN ; les audits back-office seed\u00e9s tournent chaque nuit.' },
    ],
    odemlabAside: {
      ariaLabel: 'OdemLab en bref',
      kicker: 'Projet d\u2019\u00e9quipe priv\u00e9',
      title: 'OdemLab',
      atLabel: 'Chez',
      atValue: 'Zorium, 2026',
      teamLabel: '\u00c9quipe',
      teamValue: 'Quatre d\u00e9veloppeurs',
      stackLabel: 'Stack',
      stackValue: 'Spring Boot, Next.js/React, PostgreSQL/Redis, Flyway',
      linkLabel: 'Lire l\u2019\u00e9tude de cas',
      noteLabel: 'Note technique',
    },
  },
  work: {
    title: 'Projets s\u00e9lectionn\u00e9s',
    sub: 'Des projets que je peux vous expliquer. Trois \u00e9tudes de cas d\u00e9taill\u00e9es, et quatre projets pr\u00e9sent\u00e9s plus bri\u00e8vement.',
    featured: '\u00c9tude de cas \u00e0 la une', otherTitle: 'Autres projets',
    groupByLabel: 'Grouper les projets par', groupStack: 'Par stack', groupProblem: 'Par probl\u00e8me',
    groups: {
      'java-spring': 'Java / Spring Boot', 'php-mysql': 'PHP / MySQL', 'flutter-firebase': 'Flutter / Firebase', 'python-nlp': 'Python / NLP',
      'esp8266-php': 'ESP8266 / tableau de bord PHP',
      concurrency: 'Justesse sous concurrence', fragmented: 'Informations et parcours dispers\u00e9s', 'course-pdfs': 'PDF de cours denses', 'line-counting': 'Comptage manuel sur ligne de production',
    },
    showLess: 'voir moins', showFewer: 'Afficher moins', showMoreTags: 'Afficher {count} autres tags',
    walkthroughNote: 'Une partie de ce travail est priv\u00e9e. Je peux vous montrer le code, les \u00e9crans ou les choix techniques lors d\u2019un appel.',
    notesSummary: 'Notes techniques', problemLabel: 'Probl\u00e8me', approachLabel: 'Approche', outcomeLabel: 'Ce qui a \u00e9t\u00e9 livr\u00e9', decisionsLabel: 'Mes choix', differentlyLabel: 'Ce que je ferais autrement',
    stackLabel: 'Stack technologique', stackAreaLabel: 'Domaine', stackToolsLabel: 'Outils et m\u00e9thodes', caseStudyFacts: 'Faits et sources',
    roleLabel: 'Mon r\u00f4le', architectureLabel: 'Architecture', qualityLabel: 'Qualit\u00e9 et tests',
    explore: 'Ouvrir l\u2019\u00e9tude de cas', close: 'Fermer', discuss: 'Parler de ce projet', screensLabel: '\u00c9crans', galleryNote: 'Captures entre octobre et d\u00e9cembre 2026. Certains d\u00e9tails de l\u2019interface ont pu changer depuis.',
    previousProject: 'Projet pr\u00e9c\u00e9dent', nextProject: 'Projet suivant', previousScreen: '\u00c9cran pr\u00e9c\u00e9dent', nextScreen: '\u00c9cran suivant', enlarge: 'Agrandir l\u2019\u00e9cran', imageUnavailable: 'Aper\u00e7u indisponible', retryImage: 'R\u00e9essayer l\u2019image',
    projects: {
      odemlab: { title: 'OdemLab : plateforme e-commerce soins', year: '2026', kind: '\u00c9quipe de 4, d\u00e9p\u00f4t priv\u00e9', heading: 'OdemLab', lead: 'd',
        cardRole: 'Modules m\u00e9tier, web et commandes',
        description: 'Plateforme de soins de la peau d\u00e9velopp\u00e9e en \u00e9quipe de quatre, avec diagnostic IA et boutique React Native. J\u2019ai construit les modules m\u00e9tier backend, la vitrine web/back-office, le tunnel de commande, le syst\u00e8me de design partag\u00e9 et le tunnel d\u2019achat.',
        problem: 'Une boutique de soins de la peau avait besoin d’un tunnel de commande qui tarifie chaque commande côté serveur, bloque les soumissions en double et permet d’annuler les opérations longues comme le paiement, l’import et le scan mobile. Les notifications admin devaient aussi livrer les e-mails immédiatement et rester synchronisées entre les onglets.',
        highlight: 'Les commandes sont tarif\u00e9es c\u00f4t\u00e9 serveur, prot\u00e9g\u00e9es par une machine \u00e0 \u00e9tats et l\u2019idempotence : un client ne peut pas modifier un montant et une commande ne peut pas \u00eatre cr\u00e9\u00e9e deux fois. Les types d\u2019API TypeScript du frontend sont g\u00e9n\u00e9r\u00e9s depuis les sch\u00e9mas OpenAPI (52 DTO) et la CI \u00e9choue \u00e0 la moindre d\u00e9rive.',
        result: 'Les migrations Flyway se rejouent depuis une base vide, avec un test de version dupliqu\u00e9e. Les notifications admin d\u00e9clenchent la livraison des e-mails d\u00e8s que les signaux PostgreSQL NOTIFY/LISTEN r\u00e9veillent le listener, et restent synchronis\u00e9es entre les onglets.',
        stack: [
          { area: 'Backend', tools: 'Java 21, monolithe modulaire Spring Boot, PostgreSQL, Redis, Flyway, PostgreSQL NOTIFY/LISTEN' },
          { area: 'Web et contrat', tools: 'Next.js, React, types d’API TypeScript générés depuis les schémas OpenAPI (52 DTO), système de design partagé' },
          { area: 'Livraison et tests', tools: 'Docker, Google Cloud Run, GitHub Actions, Testcontainers, Playwright, audits back-office seedés nocturnes' },
        ],
        role: 'Backend et web. J\u2019ai construit les modules m\u00e9tier et le tunnel de commande, ainsi que la vitrine web/back-office, le syst\u00e8me de design partag\u00e9 et le tunnel d\u2019achat. Le diagnostic IA et l\u2019application React Native sont le travail de mes co\u00e9quipiers.',
        architecture: 'Monolithe modulaire Spring Boot, web Next.js/React, PostgreSQL/Redis, types d\u2019API TypeScript g\u00e9n\u00e9r\u00e9s depuis les sch\u00e9mas OpenAPI et v\u00e9rifi\u00e9s en CI, Flyway, Google Cloud Run.',
        quality: 'Tarification serveur, machine \u00e0 \u00e9tats et idempotence des commandes ; services de commande d\u00e9coup\u00e9s sous tests de caract\u00e9risation (800 lignes ou moins chacun) ; types d\u2019API TypeScript g\u00e9n\u00e9r\u00e9s depuis les sch\u00e9mas OpenAPI (52 DTO) avec contr\u00f4le CI anti-d\u00e9rive ; migrations Flyway rejouables avec protection anti-version dupliqu\u00e9e ; audits back-office seed\u00e9s sans violation bloquante.',
        links: [{ label: 'Gaps d\u2019ing\u00e9nierie', href: '/work/odemlab/engineering-gaps/' }],
        linkHref: '/work/odemlab/', linkLabel: 'Note d\u2019architecture' },
      procure: { title: 'ProcureFlow : approvisionnement B2B', year: '2026', kind: 'Full-stack, Spring Boot et Angular', heading: 'ProcureFlow', lead: 'F',
        cardRole: 'Demandes, approbations, budgets et copilote IA',
        description: 'Plateforme d\u2019achats B2B multi-tenant : demandes, approbations, fournisseurs, commandes, factures et budgets. Les demandes suivent un circuit d\u2019approbation \u00e0 paliers avec d\u00e9l\u00e9gation born\u00e9e, et le budget est r\u00e9serv\u00e9 atomiquement \u00e0 l\u2019approbation.',
        problem: 'Une plateforme d’achats B2B multi-tenant devait faire suivre les demandes dans un circuit d’approbation à paliers avec délégation bornée et réserver le budget au moment de l’approbation, sans exposer les données d’un autre tenant. Les montants, les réservations budgétaires et les totaux multi-devises devaient rester justes sous des requêtes concurrentes.',
        highlight: 'Isolement multi-tenant : les acc\u00e8s inter-tenant r\u00e9pondent 404, jamais 403. Les montants sont recalcul\u00e9s c\u00f4t\u00e9 serveur avec des cl\u00e9s d\u2019idempotence, et les types du frontend sont g\u00e9n\u00e9r\u00e9s depuis le contrat d\u2019API.',
        result: 'Rotation des jetons JWT, interface bilingue FR/EN et copilote IA derri\u00e8re une interface de fournisseur. Le copilote est d\u00e9sactiv\u00e9 par d\u00e9faut ; il n\u2019y a pas encore de validation avec un fournisseur r\u00e9el.',
        stack: [
          { area: 'Backend', tools: 'Java 25 LTS, monolithe modulaire Spring Boot 4.2.1, PostgreSQL, MongoDB, Flyway, verrous pessimistes, clés d’idempotence, JWT avec rotation des jetons' },
          { area: 'Frontend et contrat', tools: 'Angular 21, types TypeScript générés depuis OpenAPI et vérifiés en CI, interface bilingue FR/EN' },
          { area: 'Qualité et livraison', tools: 'Docker, tests d’intégration JUnit 5, ArchUnit, tests de course à deux threads, tests de mutation PIT, Vitest, Playwright' },
          { area: 'Copilote IA', tools: 'Interface de fournisseur derrière un interrupteur, désactivé par défaut ; pas encore de validation avec un fournisseur réel' },
        ],
        role: 'Solo full-stack, 52 jours, 415 commits hors Dependabot (442 au total). Workflows d\u2019approvisionnement multi-tenant, approbations, budgets, isolation des donn\u00e9es et copilote IA.',
        architecture: 'Monolithe modulaire Spring Boot 4.2.1 sur Java 25 LTS, SPA Angular 21, PostgreSQL/MongoDB, Flyway, JWT courts avec rotation, Docker.',
        quality: '250 tests d’intégration + 187 tests unitaires/ArchUnit (vérification complète du backend le 27 décembre 2026 à e19cfc2) ; 92,3 % de lignes / 75,1 % de branches (artefact CI JaCoCo : 92,29 % / 75,10 %) ; PIT 99 % (100 mutants tués sur 101, non ré-exécuté lors de la passe de décembre) ; 85 Vitest et 121 exécutions Playwright (CI frontend du 27 décembre) ; 18 tests de concurrence à deux threads dans 12 classes d’intégration. Isolation des tenants, réservation budgétaire atomique, frontières de modules vérifiées automatiquement.',
        decisions: [
          'Isolation multi-tenant d\u2019abord : un acc\u00e8s inter-tenant renvoie 404, jamais 403.',
          'R\u00e9servation budg\u00e9taire dans la transaction d\u2019approbation, avec un 409 en cas de d\u00e9passement.',
          'Types OpenAPI g\u00e9n\u00e9r\u00e9s et v\u00e9rifi\u00e9s en CI ; une d\u00e9rive casse le build.',
          'Totaux c\u00f4t\u00e9 serveur : l\u2019analytique des d\u00e9penses vient d\u2019agr\u00e9gats serveur. Une devise unique m\u00e8ne avec une ligne principale ; les devises mixtes restent dans un tableau par devise.',
        ],
        differently: [
          'J\u2019ai construit la surface fonctionnelle avant de fermer les cas d\u2019abus et les preuves d\u2019exploitation. L\u2019audit a trouv\u00e9 : pas de limitation des tentatives de connexion, la possibilit\u00e9 de rejoindre un workspace avec un slug connu, des listes non pagin\u00e9es, pas de sauvegarde/restauration et pas de suspension de compte. Je les ai corrig\u00e9s, mais l\u2019ordre \u00e9tait faux.',
          'v0.1.0 est la release candidate taguée et non signée (29 novembre 2026). La checklist reste non signée et il n’existe pas de candidat ni de tag plus récent. La passe QA juge la qualité automatisée CLEAN et recommande NO-GO pour la production, car le rollback, le smoke de staging, la preuve avec un fournisseur réel et une mesure de performance à jour restent non vérifiés. Main à e19cfc2 tourne sur Java 25 LTS et Spring Boot 4.2.1 et porte le durcissement post-tag jusqu’au 27 décembre 2026, dont l’atténuation jjwt/CVE-2026-142242 (PR #142) et le polissage tenant gate, tests et tableau de bord (PR #143) ; c’est de la maintenance, pas la signature de la release. La dernière vérification CI complète a eu lieu le 27 décembre 2026 à e19cfc2. Les captures et la démo montrent l’UI du 14 décembre 2026.',
        ],
        differentlyHref: 'https://github.com/AhmedOL0/ProcureFlow/blob/main/docs/audit/case-study-facts.md',
        links: [
          { label: 'D\u00e9p\u00f4t', href: 'https://github.com/AhmedOL0/ProcureFlow' },
          { label: 'Faits et sources', href: 'https://github.com/AhmedOL0/ProcureFlow/blob/main/docs/audit/case-study-facts.md' },
          { label: 'CI backend', href: 'https://github.com/AhmedOL0/ProcureFlow/actions/runs/52139948742' },
          { label: 'Tag v0.1.0 · 29 nov. 2026', href: 'https://github.com/AhmedOL0/ProcureFlow/releases/tag/v0.1.0' },
        ],
        linkLabel: 'Lire l\u2019\u00e9tude de cas', linkHref: '/work/procureflow/' },
      med: { title: 'MediCare : plateforme de gestion de cabinet', year: '2025', kind: 'Stage, full-stack', heading: 'MediCare', lead: 'Care',
        cardRole: 'R\u00e9servation, plannings et dossiers patients',
        description: 'Plateforme de gestion de cabinet m\u00e9dical avec recherche par sp\u00e9cialit\u00e9, r\u00e9servation en ligne, plannings et dossiers patients. Trois espaces : patient, m\u00e9decin et administrateur.',
        problem: 'Un cabinet avait besoin d’un seul parcours pour la recherche par spécialité, la réservation en ligne, les plannings médecins et les dossiers patients, partagé entre espaces patient, médecin et administrateur. Un créneau pouvait sembler libre alors que deux demandes étaient en cours, le chemin de réservation devait donc vérifier la disponibilité à l’écriture.',
        highlight: 'Espaces s\u00e9par\u00e9s pour patients, m\u00e9decins et administrateurs, avec contr\u00f4le des cr\u00e9neaux qui emp\u00eache les doubles r\u00e9servations \u00e0 l\u2019\u00e9criture.',
        result: 'Recherche par sp\u00e9cialit\u00e9, r\u00e9servation en ligne et dossiers patients dans un seul parcours.',
        stack: [
          { area: 'Backend', tools: 'PHP, Laravel, MySQL' },
          { area: 'Interface', tools: 'JavaScript, Bootstrap, trois espaces distincts pour patients, médecins et administrateurs' },
          { area: 'Règles de réservation', tools: 'Un modèle de rendez-vous lu par trois vues, contrôle serveur des créneaux qui refuse les doubles réservations à l’écriture' },
        ],
        linkHref: '/fr/work/medicare/', linkLabel: 'Lire l\u2019\u00e9tude de cas' },
      fit: { title: 'FitTrack : suivi sportif', year: '2025', kind: '\u00c9quipe de 2, full-stack', heading: 'FitTrack', lead: 'i',
        cardRole: 'Programmes, profil sant\u00e9, admin',
        description: 'Application web de fitness personnel pour les programmes, s\u00e9ances et performances, avec profil sant\u00e9 (IMC, d\u00e9pense \u00e9nerg\u00e9tique), biblioth\u00e8que d\u2019exercices et espace admin.',
        problem: 'Les outils de fitness personnel séparent souvent la planification, le suivi et les données santé sur des écrans qui ne partagent pas de modèle. FitTrack devait garder le programme, la séance et le journal de performance sur un seul chemin, avec un profil santé et une bibliothèque d’exercices qu’un admin pouvait maintenir.',
        highlight: 'Parcours programmes/s\u00e9ances, indicateurs sant\u00e9 et espace admin pour la biblioth\u00e8que d\u2019exercices.',
        result: 'Espace admin et profil sant\u00e9 avec IMC et d\u00e9pense \u00e9nerg\u00e9tique.',
        stack: [
          { area: 'Backend', tools: 'Spring Boot' },
          { area: 'Frontend', tools: 'Next.js, React, TypeScript, Tailwind CSS' },
          { area: 'Données et livraison', tools: 'MySQL, Docker' },
          { area: 'Modèle produit', tools: 'Chaîne programme, séance et journal de performance ; IMC et dépense énergétique à côté des données d’entraînement ; bibliothèque d’exercices maintenue par l’admin' },
        ],
        role: 'Full-stack. Programmes, s\u00e9ances, performances, profil sant\u00e9, biblioth\u00e8que d\u2019exercices et espace admin.',
        architecture: 'Spring Boot, Next.js/React, MySQL, Docker.',
        linkHref: '/fr/work/fittrack/', linkLabel: 'Lire l\u2019\u00e9tude de cas' },
      campus: { title: 'Smart Campus Companion', year: '2026', kind: '\u00c9quipe de 4, Flutter', heading: 'Campus', lead: 'a',
        cardRole: 'Salles QR, vue RA, r\u00e9servations',
        description: 'Application Flutter de campus : scan des QR codes sur les portes pour ouvrir une fiche salle (capacit\u00e9, \u00e9quipements) avec vue RA. Emploi du temps, r\u00e9servations, annonces mod\u00e9r\u00e9es et signalements sur trois r\u00f4les.',
        problem: 'Les informations de campus sont généralement dispersées entre emplois du temps, PDF, panneaux et groupes de discussion. Le projet demandait ce qui change si la salle elle-même devient le point d’entrée : scanner le QR code sur la porte, voir capacité et équipements, puis réserver, signaler ou lire les annonces, avec la modération dans le parcours.',
        highlight: 'Fiche salle par QR code avec vue RA ; emploi du temps, r\u00e9servations, annonces mod\u00e9r\u00e9es et signalements sur trois r\u00f4les.',
        result: 'Trois espaces ; fiches salle par QR code et vue RA.',
        stack: [
          { area: 'Mobile', tools: 'Flutter, Dart, Riverpod' },
          { area: 'Données et services', tools: 'Firebase, Firestore' },
          { area: 'Entrée par la salle', tools: 'Scanner QR sur les portes, vue RA, ARCore/ARKit' },
          { area: 'Modération', tools: 'Annonces modérées, signalements, accès à trois rôles' },
        ],
        role: 'Mobile. Fiches salle par QR code, vue RA, emploi du temps, r\u00e9servations, annonces mod\u00e9r\u00e9es et signalements sur trois r\u00f4les.',
        architecture: 'Flutter, Firebase/Firestore, Riverpod, ARCore/ARKit.',
        linkHref: '/fr/work/smart-campus/', linkLabel: 'Lire l\u2019\u00e9tude de cas' },
      sum: { title: 'SmartSummarizer', year: '2025', kind: '\u00c9quipe de 4, NLP', heading: 'R\u00e9sumeur', lead: 'u',
        cardRole: 'R\u00e9sum\u00e9s, quiz et cartes mentales',
        description: 'Projet d\u2019\u00e9quipe qui transforme les PDF de cours en outils d\u2019\u00e9tude : r\u00e9sum\u00e9s, audio, quiz et cartes mentales avec CamemBERT et Groq.',
        problem: 'Un PDF de cours est une mauvaise surface d’étude : long, difficile à parcourir et incapable de se transformer en exercice. Le projet demandait si une même source pouvait produire plusieurs formats d’étude (résumés, audio, quiz et cartes mentales) sans que l’étudiant reconstruise le matériau à la main.',
        highlight: 'Les PDF deviennent des r\u00e9sum\u00e9s et des quiz via l\u2019extraction CamemBERT et la g\u00e9n\u00e9ration Groq.',
        result: 'Outil d\u2019\u00e9tude NLP construit en \u00e9quipe, avec r\u00e9sum\u00e9s, quiz et cartes mentales.',
        stack: [
          { area: 'Pipeline', tools: 'Python, Flask, ingestion des PDF vers résumés, audio, quiz et cartes mentales' },
          { area: 'Extraction', tools: 'PyTorch, CamemBERT, spaCy' },
          { area: 'Génération', tools: 'Groq, séparé de l’étape d’extraction' },
        ],
        linkHref: '/fr/work/smart-summarizer/', linkLabel: 'Lire l\u2019\u00e9tude de cas' },
      iot: { title: 'Syst\u00e8me de comptage de cannes', year: '2024 \u00b7 PFE DUT', kind: 'Embarqu\u00e9, projet de fin d\u2019\u00e9tudes', heading: 'IoT', lead: 'T',
        cardRole: 'Capteur laser, firmware, dashboard',
        description: 'Syst\u00e8me de comptage bas\u00e9 sur ESP8266 utilisant un capteur laser pour compter les cannes sur une ligne de production, avec affichage OLED et tableau de bord Wi-Fi.',
        problem: 'Le comptage manuel sur une ligne de production est répétitif et facile à perdre. Le brief demandait un petit appareil local capable de compter les cannes au passage, d’afficher le total là où se tient l’opérateur et de le publier sur un tableau de bord en Wi-Fi tout en gardant le compteur local comme source de vérité.',
        highlight: 'D\u00e9tection laser embarqu\u00e9e avec comptage local et tableau de bord Wi-Fi.',
        result: 'Prototype de ligne de production avec affichage OLED et tableau de bord PHP/MySQL.',
        stack: [
          { area: 'Détection et firmware', tools: 'ESP8266, capteur laser VL53L0X, comptage embarqué' },
          { area: 'Affichage sur ligne', tools: 'Affichage OLED au niveau de la ligne' },
          { area: 'Tableau de bord', tools: 'Liaison Wi-Fi, PHP, MySQL ; le tableau de bord sert d’affichage' },
        ],
        linkHref: '/fr/work/cane-counting/', linkLabel: 'Lire l\u2019\u00e9tude de cas' },
    },
  },
  exp: {
    title: 'Exp\u00e9rience', sub: 'Les postes que j\u2019ai occup\u00e9s, de l\u2019automatisation QA au d\u00e9veloppement full-stack.', latest: 'Poste le plus r\u00e9cent',
    jobs: [
      { when: 'JUIN-SEPT. 2026 \u00b7 AGADIR, SUR SITE', title: 'Stage de fin d\u2019ann\u00e9e (PFA) : D\u00e9veloppeur Full-Stack', org: 'Zorium, Technoparc Agadir', where: 'Plateforme OdemLab, \u00e9quipe de quatre',
        tags: ['Java 21', 'Spring Boot', 'PostgreSQL', 'Redis', 'Next.js', 'React', 'TypeScript', 'Docker', 'Google Cloud Run', 'GitHub Actions'],
        points: ['Modules m\u00e9tier backend, en particulier les commandes : tarification serveur, machine \u00e0 \u00e9tats et idempotence.', 'Vitrine et back-office : catalogue, fiche produit et \u00e9crans admin ; types d\u2019API TypeScript g\u00e9n\u00e9r\u00e9s depuis les sch\u00e9mas OpenAPI (52 DTO) avec contr\u00f4le CI anti-d\u00e9rive ; syst\u00e8me de design partag\u00e9 et tunnel d\u2019achat.', 'Notifications admin group\u00e9es avec \u00e9tat de lecture par destinataire et livraison d\u2019e-mails imm\u00e9diate d\u00e9clench\u00e9e par PostgreSQL NOTIFY/LISTEN ; migrations Flyway rejouables depuis une base vide.', 'Op\u00e9rations longues (paiement, import, scan) annulables avec un statut lent explicite.'] },
      { when: 'JUIL.-SEPT. 2025 \u00b7 DISTANCIEL', title: 'Stagiaire D\u00e9veloppeur Full-Stack', org: 'MOUSSA SOFT, Agadir',
        tags: ['PHP', 'Laravel', 'MySQL', 'JavaScript', 'Bootstrap'],
        points: ['MediCare : recherche par sp\u00e9cialit\u00e9, r\u00e9servation en ligne, plannings et dossiers patients ; trois r\u00f4les avec contr\u00f4le des cr\u00e9neaux.'] },
      { when: 'MARS-JUIN 2024 \u00b7 AGADIR, SUR SITE', title: 'Stage de fin d\u2019\u00e9tudes (DUT) : D\u00e9veloppeur Embarqu\u00e9', org: 'MOUSSA SOFT, Agadir',
        tags: ['ESP8266', 'VL53L0X', 'PHP', 'MySQL'],
        points: ['Syst\u00e8me de comptage de cannes avec ESP8266 + capteur laser, \u00e9cran OLED et tableau de bord PHP/MySQL en Wi-Fi.'] },
      { when: 'JUIN-AO\u00fbT 2023', title: 'Stagiaire QA Automatisation', org: 'Univers Architecture Maroc',
        tags: ['Python', 'Selenium', 'ChromeDriver', 'Page Objects'],
        points: ['Tests manuels remplac\u00e9s par des suites Selenium rejou\u00e9es \u00e0 chaque livraison, un point de changement par \u00e9cran.'] },
    ],
  },
  edu: {
    title: 'Formation', sub: 'Les deux programmes derri\u00e8re ce travail. Ce que j\u2019ai \u00e9tudi\u00e9, et ce que \u00e7a a chang\u00e9.',
    entries: [
      { years: '2024-Pr\u00e9sent', title: 'Cycle ing\u00e9nieur, G\u00e9nie logiciel', school: 'ENSIASD, Universit\u00e9 Ibn Zohr, Taroudant', desc: 'Intelligence artificielle, science des donn\u00e9es, architecture logicielle.', level: 'BAC+5' },
      { years: '2022-2024 \u00b7 Mention bien', title: 'DUT, G\u00e9nie informatique embarqu\u00e9', school: 'EST Oujda, \u00c9cole Sup\u00e9rieure de Technologie', desc: 'Syst\u00e8mes embarqu\u00e9s, IoT, firmware : ESP32/ESP8266, Arduino, Raspberry Pi. Projet de fin d\u2019\u00e9tudes : syst\u00e8me de comptage de cannes par laser.', level: 'BAC+2' },
    ],
  },
  behind: {
    title: 'Stack principale',
    sub: 'Les outils que j\u2019utilise. Ceux que j\u2019utilise le plus ; le CV a la liste compl\u00e8te.',
    layerLabel: 'Couche', stackLabel: 'Stack', usedInLabel: 'Utilis\u00e9 dans',
    categories: [
      { name: 'Backend', items: ['Java', 'Spring Boot', 'Spring Security', 'PostgreSQL', 'Flyway', 'OpenAPI'], usedIn: [
        { label: 'OdemLab', href: '#work-odemlab' }, { label: 'ProcureFlow', href: '#work-procure' },
      ] },
      { name: 'Frontend', items: ['Angular', 'React', 'Next.js', 'TypeScript'], usedIn: [
        { label: 'OdemLab', href: '#work-odemlab' }, { label: 'ProcureFlow', href: '#work-procure' },
      ] },
      { name: 'Qualit\u00e9', items: ['Playwright', 'JUnit 5', 'Testcontainers', 'ArchUnit', 'axe-core'], usedIn: [
        { label: 'OdemLab', href: '#work-odemlab' }, { label: 'ProcureFlow', href: '#work-procure' }, { label: 'Portfolio', href: '#top' },
      ] },
      { name: 'Livraison', items: ['Docker', 'GitHub Actions'], usedIn: [
        { label: 'OdemLab', href: '#work-odemlab' }, { label: 'ProcureFlow', href: '#work-procure' }, { label: 'Portfolio', href: '#top' },
      ] },
    ],
  },
  aboutMe: {
    title: 'Profil',
    sub: 'Comment j\u2019en suis arriv\u00e9 l\u00e0, en bref.',
    role: '\u00c9l\u00e8ve-ing\u00e9nieur, d\u00e9veloppeur full-stack',
    body: 'J\u2019ai commenc\u00e9 par l\u2019embarqu\u00e9 : capteurs, firmware, un syst\u00e8me de comptage de cannes pour mon projet de DUT. C\u2019est l\u00e0 que j\u2019ai compris qu\u2019un produit vaut ce que valent ses parties invisibles. Je suis pass\u00e9 au backend pour la m\u00eame raison : commandes, permissions, migrations et \u00e9tats d\u2019\u00e9chec sont l\u00e0 o\u00f9 se prennent les vraies d\u00e9cisions. L\u2019interface compte toujours, mais je commence par le syst\u00e8me derri\u00e8re.',
    currentlyLabel: 'En ce moment', currentlyBuilding: 'j\u2019am\u00e9liore', currentlyAfter: '(Java 25 LTS / Spring Boot 4.2.1) apr\u00e8s sa release candidate v0.1.0 : fiabilit\u00e9 des tests, gestion des erreurs API et pr\u00e9paration de release', currentlyOpen: 'Ouvert \u00e0 un stage PFE, f\u00e9vrier-juin 2027.',
    interests: ['Arts martiaux et entra\u00eenement en salle', 'D\u00e9p\u00f4ts publics sur GitHub'],
    langsTitle: 'Langues',
    langs: [{ l: 'Arabe', lvl: 'maternelle' }, { l: 'Fran\u00e7ais', lvl: 'professionnel' }, { l: 'Anglais', lvl: 'professionnel' }],
  },
  contact: {
    title: 'Parlons de votre PFE.',
    sub: 'Je cherche un ', subEm: 'stage PFE', subEnd: ', backend ou full-stack, Maroc ou Europe, sur site ou \u00e0 distance. Je r\u00e9ponds g\u00e9n\u00e9ralement en moins de 24 heures.',
    name: 'Votre nom', email: 'Adresse e-mail',
    msg: 'D\u00e9tails du projet', send: 'Envoyer', sending: 'Envoi…',
    success: '\u2713 Message envoy\u00e9. Je vous r\u00e9ponds vite.', error: '\u2717 Une erreur s\u2019est produite. \u00c9crivez-moi directement.',
    mailto: '\u2713 Votre application e-mail s\u2019ouvre avec le message pr\u00eat \u00e0 envoyer.',
    errors: { required: 'Merci de remplir ce champ.', email: 'Saisissez une adresse e-mail valide.' },
    projectIntro: 'Je souhaite discuter de {project}.', projectSubject: 'Contact portfolio : {project}',
    respondTime: 'Je r\u00e9ponds g\u00e9n\u00e9ralement sous 24 heures',
    retry: 'R\u00e9essayer',
    direct: 'E-mail direct', emailSubject: 'Demande de stage PFE 2027', loc: 'Maroc', linkedin: 'LinkedIn', github: 'GitHub',
    briefStatus: 'OUVERT PFE \u00b7 2027', briefPeriodLabel: 'P\u00e9riode', briefPeriod: 'F\u00e9v.-juin 2027', briefRolesLabel: 'R\u00f4les', briefRoles: 'Backend \u00b7 Full-stack', briefLocationLabel: 'Localisation', briefLocation: 'Maroc \u00b7 ouvert \u00e0 l\u2019Europe \u00b7 sur site ou \u00e0 distance', briefReplyLabel: 'R\u00e9ponse',
    copy: 'Copier', copied: 'Copi\u00e9', copyEmail: 'Copier l\u2019adresse e-mail',
    privacy: 'Formulaire via Web3Forms, pages vues et \u00e9v\u00e9nements de performance/erreur GoatCounter, pas de cookies ni de traceurs publicitaires.',
  },
  footer: { top: 'Haut', elsewhere: 'Ailleurs', explore: 'Explorer', built: 'Construit au Maroc, mis \u00e0 jour en d\u00e9cembre 2026, pages vues + \u00e9v\u00e9nements performance/erreur GoatCounter, pas de cookies ni de traceurs publicitaires' },
  print: { label: 'Dossier de portfolio', name: 'Ahmed Ouarrali', siteLabel: 'Site' },
  dock: { home: 'Accueil', whatIDo: 'Ce que je fais', work: 'Projets', contact: 'Contact', contents: 'Sommaire', contentsTitle: 'Sommaire', contentsClose: 'Fermer le sommaire', lang: 'Langue', nav: 'Navigation rapide', footerNav: 'Navigation du pied de page', toggleLight: 'Passer en mode clair', toggleDark: 'Passer en mode sombre', resume: 'CV', cvFullStack: 'CV Full-Stack', cvQA: 'CV QA Automatisation', linkedin: 'LinkedIn', github: 'GitHub', email: 'E-mail', backToTop: 'Retour en haut' },
  palette: {
    label: 'Palette de commandes', open: 'Ouvrir la palette de commandes', placeholder: 'Rechercher sections, projets et actions',
    empty: 'Aucun r\u00e9sultat.', sections: 'Sections', projects: 'Projets', actions: 'Actions', documents: 'Fichiers CV',
    copyEmail: 'Copier l\u2019adresse e-mail', emailCopied: 'E-mail copi\u00e9', openGithub: 'Ouvrir le profil GitHub', openLinkedin: 'Ouvrir le profil LinkedIn',
    switchToFr: 'Passer en fran\u00e7ais', switchToEn: 'Passer en anglais', results: 'R\u00e9sultats : {count}',
    hintMove: 'Naviguer', hintSelect: 'S\u00e9lectionner', hintClose: 'Fermer',
  },
  error: {
    label: 'Erreur', title: 'Cette page a rencontr\u00e9 un probl\u00e8me.',
    sub: 'Rechargez-la, cela r\u00e8gle souvent le cas. Sinon, \u00e9crivez-moi et je regarde.',
    refresh: 'Recharger la page', home: 'Retour \u00e0 l\u2019accueil',
    still: 'Toujours bloqu\u00e9 ? \u00c9crivez-moi :',
  },
};

export const DICTS: Record<Lang, Dict> = { en, fr };

export const PROJECT_IDS = ['odemlab', 'procure', 'med', 'fit', 'campus', 'sum', 'iot'] as const;
export type ProjectId = typeof PROJECT_IDS[number];

// One registry per project: identity, public DOM anchor, case-study slug and
// whether it is a flagship. Everything else (tags, thumbs, galleries, copy)
// is keyed by the same id, so inserting a project never shifts another one.
export type ProjectConfig = {
  id: ProjectId;
  anchor: string;
  caseSlug: string;
  featured: boolean;
};
export const PROJECT_CONFIG: Record<ProjectId, ProjectConfig> = {
  odemlab: { id: 'odemlab', anchor: 'odemlab', caseSlug: 'odemlab', featured: true },
  procure: { id: 'procure', anchor: 'procure', caseSlug: 'procureflow', featured: true },
  med: { id: 'med', anchor: 'medical', caseSlug: 'medical', featured: false },
  fit: { id: 'fit', anchor: 'fittrack', caseSlug: 'fittrack', featured: false },
  campus: { id: 'campus', anchor: 'campus', caseSlug: 'smart-campus', featured: true },
  sum: { id: 'sum', anchor: 'summarizer', caseSlug: 'smart-summarizer', featured: false },
  iot: { id: 'iot', anchor: 'iot', caseSlug: 'iot', featured: false },
};

// Two factual grouping lenses for Selected work: the stack each project is
// built on, and the problem its case study opens with. Group order follows
// first appearance in PROJECT_IDS; labels live in t.work.groups.
export const PROJECT_GROUPS: Record<ProjectId, Record<WorkGroupMode, WorkGroupKey>> = {
  odemlab: { stack: 'java-spring', problem: 'concurrency' },
  procure: { stack: 'java-spring', problem: 'concurrency' },
  med: { stack: 'php-mysql', problem: 'concurrency' },
  fit: { stack: 'java-spring', problem: 'fragmented' },
  campus: { stack: 'flutter-firebase', problem: 'fragmented' },
  sum: { stack: 'python-nlp', problem: 'course-pdfs' },
  iot: { stack: 'esp8266-php', problem: 'line-counting' },
};

export const PROJECT_TAGS: Record<ProjectId, string[]> = {
  odemlab: tags.odemlab,
  procure: tags.procure,
  med: tags.med,
  fit: tags.fit,
  campus: tags.campus,
  sum: tags.sum,
  iot: tags.iot,
};
export const PROJECT_THUMBS: Record<ProjectId, string> = {
  odemlab: 'thumb-odem',
  procure: 'thumb-procure',
  med: 'thumb-med',
  fit: 'thumb-fit',
  campus: 'thumb-campus',
  sum: 'thumb-sum',
  iot: 'thumb-iot',
};

export const PROJECT_GALLERIES: Record<ProjectId, ProjectGalleryImageT[]> = {
  odemlab: [
    {
      src: '/assets/work/gallery/odemlab-site.webp', width: 800, height: 397,
      alt: { en: 'OdemLab website storefront', fr: 'Vitrine web OdemLab' },
      label: { en: 'Website', fr: 'Site web' },
    },
    {
      src: '/assets/work/gallery/odemlab-shop.webp', width: 465, height: 990,
      alt: { en: 'OdemLab mobile shop with product recommendations', fr: 'Boutique mobile OdemLab avec recommandations produits' },
      label: { en: 'Shop', fr: 'Boutique' },
    },
    {
      src: '/assets/work/gallery/odemlab-scan.webp', width: 465, height: 990,
      alt: { en: 'OdemLab AI skin scan screen', fr: '\u00c9cran de scan de peau IA OdemLab' },
      label: { en: 'Skin scan', fr: 'Scan de peau' },
    },
    {
      src: '/assets/work/gallery/odemlab-routine.webp', width: 465, height: 1003,
      alt: { en: 'OdemLab routine tracking screen', fr: '\u00c9cran de suivi de routine OdemLab' },
      label: { en: 'Routine', fr: 'Routine' },
    },
    {
      src: '/assets/work/gallery/odemlab-loyalty.webp', width: 465, height: 990,
      alt: { en: 'OdemLab loyalty points screen', fr: '\u00c9cran de fid\u00e9lit\u00e9 OdemLab' },
      label: { en: 'Loyalty', fr: 'Fid\u00e9lit\u00e9' },
    },
    {
      src: '/assets/work/gallery/odemlab-catalogue.webp', width: 800, height: 394,
      alt: { en: 'OdemLab product catalogue', fr: 'Catalogue produits OdemLab' },
      label: { en: 'Catalogue', fr: 'Catalogue' },
    },
  ],
  procure: [
    {
      src: '/assets/work/gallery/procureflow-dashboard.webp', width: 1600, height: 900,
      alt: { en: 'ProcureFlow procurement overview with workspace summary and financial pulse', fr: 'Vue d\u2019ensemble ProcureFlow avec r\u00e9sum\u00e9 du workspace et pouls financier' },
      label: { en: 'Dashboard', fr: 'Tableau de bord' },
    },
    {
      src: '/assets/work/gallery/procureflow-approvals.webp', width: 1600, height: 900,
      alt: { en: 'ProcureFlow approval inbox with pending and recent decisions', fr: 'Bo\u00eete d\u2019approbation ProcureFlow avec d\u00e9cisions en attente et r\u00e9centes' },
      label: { en: 'Approvals', fr: 'Approbations' },
    },
    {
      src: '/assets/work/gallery/procureflow-suppliers.webp', width: 1600, height: 900,
      alt: { en: 'ProcureFlow supplier directory with scorecards and filters', fr: 'R\u00e9pertoire fournisseurs ProcureFlow avec scorecards et filtres' },
      label: { en: 'Suppliers', fr: 'Fournisseurs' },
    },
    {
      src: '/assets/work/gallery/procureflow-budgets.webp', width: 1600, height: 900,
      alt: { en: 'ProcureFlow budgets and spend table', fr: 'Tableau des budgets et d\u00e9penses ProcureFlow' },
      label: { en: 'Budgets', fr: 'Budgets' },
    },
    {
      src: '/assets/work/gallery/procureflow-analytics.webp', width: 1600, height: 900,
      alt: { en: 'ProcureFlow spend analytics with ordered, requested, invoiced and paid totals', fr: 'Analytique des d\u00e9penses ProcureFlow avec totaux command\u00e9s, demand\u00e9s, factur\u00e9s et pay\u00e9s' },
      label: { en: 'Analytics', fr: 'Analyse des d\u00e9penses' },
    },
    {
      src: '/assets/work/gallery/procureflow-copilot.webp', width: 1600, height: 900,
      alt: { en: 'ProcureFlow ProcureAI copilot with modes and cited-answer prompts', fr: 'Copilote ProcureAI de ProcureFlow avec modes et exemples de questions sources' },
      label: { en: 'Copilot', fr: 'Copilote' },
    },
  ],
  med: [],
  fit: [
    {
      src: '/assets/work/gallery/fittrack-landing.webp', width: 800, height: 580,
      alt: { en: 'FitTrack landing page', fr: 'Page d\u2019accueil FitTrack' },
      label: { en: 'Landing page', fr: 'Page d\u2019accueil' },
    },
    {
      src: '/assets/work/gallery/fittrack-programs.webp', width: 800, height: 604,
      alt: { en: 'FitTrack program catalogue', fr: 'Catalogue de programmes FitTrack' },
      label: { en: 'Programs', fr: 'Programmes' },
    },
    {
      src: '/assets/work/gallery/fittrack-exercises.webp', width: 800, height: 529,
      alt: { en: 'FitTrack exercise picker', fr: 'S\u00e9lection d\u2019exercices FitTrack' },
      label: { en: 'Exercise picker', fr: 'S\u00e9lection d\u2019exercices' },
    },
    {
      src: '/assets/work/gallery/fittrack-sessions.webp', width: 800, height: 757,
      alt: { en: 'FitTrack training sessions dashboard', fr: 'Tableau de bord des s\u00e9ances FitTrack' },
      label: { en: 'Sessions', fr: 'S\u00e9ances' },
    },
    {
      src: '/assets/work/gallery/fittrack-library.webp', width: 800, height: 575,
      alt: { en: 'FitTrack exercise library', fr: 'Biblioth\u00e8que d\u2019exercices FitTrack' },
      label: { en: 'Exercise library', fr: 'Biblioth\u00e8que d\u2019exercices' },
    },
    {
      src: '/assets/work/gallery/fittrack-mobile.webp', width: 500, height: 545,
      alt: { en: 'FitTrack mobile sessions screen', fr: '\u00c9cran mobile des s\u00e9ances FitTrack' },
      label: { en: 'Mobile sessions', fr: 'S\u00e9ances sur mobile' },
    },
  ],
  campus: [
    {
      src: '/assets/work/gallery/campus-home.webp', width: 500, height: 1073,
      alt: { en: 'Smart Campus home screen', fr: '\u00c9cran d\u2019accueil Smart Campus' },
      label: { en: 'Home', fr: 'Accueil' },
    },
    {
      src: '/assets/work/gallery/campus-schedule.webp', width: 500, height: 1073,
      alt: { en: 'Smart Campus schedule screen', fr: '\u00c9cran d\u2019emploi du temps Smart Campus' },
      label: { en: 'Schedule', fr: 'Emploi du temps' },
    },
    {
      src: '/assets/work/gallery/campus-announcements.webp', width: 500, height: 1073,
      alt: { en: 'Smart Campus announcements screen', fr: '\u00c9cran d\u2019annonces Smart Campus' },
      label: { en: 'Announcements', fr: 'Annonces' },
    },
    {
      src: '/assets/work/gallery/campus-reservations.webp', width: 500, height: 1073,
      alt: { en: 'Smart Campus room reservations screen', fr: '\u00c9cran de r\u00e9servations de salles Smart Campus' },
      label: { en: 'Reservations', fr: 'R\u00e9servations' },
    },
  ],
  sum: [],
  iot: [],
};

type LangCtx = { lang: Lang; setLang: (l: Lang) => void; t: Dict };

export const LangCtxObject = createContext<LangCtx>({ lang: 'en', setLang: () => {}, t: en });

export function useLang() {
  return useContext(LangCtxObject);
}
