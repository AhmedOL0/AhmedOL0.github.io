import { Component, lazy, Suspense, useEffect, useRef, useState, type ReactNode } from 'react';
import CommandPalette from './components/CommandPalette';
import Dock, { TopPills } from './components/Dock';
import Hero from './components/Hero';
import PrintMasthead from './components/PrintMasthead';
import MagneticCursor from './components/MagneticCursor';
import { LangProvider } from './i18n';
import { useLang } from './i18n-data';
import { mailtoHref } from './lib/site';
import { useActiveSection, useBackToTop, useHashScroll, useProgress, useTheme } from './hooks';

// Below-the-fold sections are code-split: Hero + nav stay in the initial
// bundle (LCP), everything else loads in parallel chunks. This shortens the
// critical request chain (techIcons, Contact form, i18n-heavy sections).
const WhatIDo = lazy(() => import('./components/WhatIDo'));
const Work = lazy(() => import('./components/Work'));
const Experience = lazy(() => import('./components/Experience'));
const Education = lazy(() => import('./components/Experience').then((m) => ({ default: m.Education })));
const BehindTheWork = lazy(() => import('./components/BehindTheWork'));
const AboutMe = lazy(() => import('./components/AboutMe'));
const Contact = lazy(() => import('./components/Contact'));

class ErrorBoundary extends Component<{ children: ReactNode }, { hasError: boolean }> {
  state = { hasError: false };
  static getDerivedStateFromError() { return { hasError: true }; }
  render() {
    if (this.state.hasError) return <ErrorFallback />;
    return this.props.children;
  }
}

function ErrorFallback() {
  const { t, lang } = useLang();
  const headingRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => { headingRef.current?.focus(); }, []);
  return (
    <>
      <div className="folio-grid" aria-hidden="true" />
      <div className="folio-frame" aria-hidden="true" />
      <main id="main" className="error-block">
        <div className="error-panel" role="alert">
          <p className="error-eyebrow">{t.error.label}</p>
          <h1 ref={headingRef} tabIndex={-1} className="error-title font-serif-d">{t.error.title}</h1>
          <p className="error-sub">{t.error.sub}</p>
          <div className="error-actions">
            <button className="btn btn-gold" onClick={() => window.location.reload()}>
              {t.error.refresh}
            </button>
            <a className="btn btn-ghost" href={lang === 'fr' ? '/fr/' : '/'}>
              {t.error.home}
            </a>
          </div>
          <p className="error-contact">
            {t.error.still} <a href={mailtoHref(t.contact.emailSubject)}>ahmedouarrali12@gmail.com</a>
          </p>
        </div>
      </main>
    </>
  );
}

function Footer() {
  const { t, lang } = useLang();
  const emailHref = mailtoHref(t.contact.emailSubject);
  const cols: { head: string; links: { label: string; href: string }[] }[] = [
    { head: t.nav.work, links: [{ label: 'OdemLab', href: '#work-odemlab' }, { label: 'ProcureFlow', href: '#work-procure' }, { label: 'Smart Campus', href: '#work-campus' }] },
    { head: t.footer.explore, links: [{ label: t.nav.experience, href: '#experience' }, { label: t.nav.education, href: '#education' }, { label: t.nav.behind, href: '#behind' }, { label: t.nav.aboutMe, href: '#about' }, { label: t.nav.contact, href: '#contact' }] },
    { head: t.footer.elsewhere, links: [{ label: 'GitHub', href: 'https://github.com/AhmedOL0' }, { label: 'LinkedIn', href: 'https://www.linkedin.com/in/ahmed-ouarrali' }, { label: 'Email', href: emailHref }] },
  ];
  return (
    <footer className="relative z-[1] footer-block border-t text-[.85rem] footer-container" style={{ overflow: 'hidden' }}>
      <nav className="mx-auto grid max-w-[1120px] grid-cols-2 gap-6 sm:gap-10 lg:grid-cols-[1.4fr_1fr_1fr_1fr]" aria-label={t.dock.footerNav}>
        <div>
          <p className="font-serif-d text-xl sm:text-2xl font-bold footer-brand">
            A<em className="not-italic footer-dot">.</em>Ouarrali
          </p>
          <p className="mt-3 max-w-[30ch] footer-tagline">{t.hero.badge}</p>
          <div className="footer-socials mt-5 flex gap-3">
            <a href="https://github.com/AhmedOL0" target="_blank" rel="noopener noreferrer" aria-label={t.dock.github} className="footer-social-icon">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4"/><path d="M9 18c-4.51 2-5-2-7-2"/></svg>
            </a>
            <a href="https://www.linkedin.com/in/ahmed-ouarrali" target="_blank" rel="noopener noreferrer" aria-label={t.dock.linkedin} className="footer-social-icon">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/></svg>
            </a>
            <a href={emailHref} aria-label={t.dock.email} className="footer-social-icon">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>
            </a>
          </div>
        </div>
        {cols.map((c) => (
          <div key={c.head}>
            <p className="font-mono-d mb-4 text-[.72rem] uppercase tracking-[.2em] footer-col-head">{c.head}</p>
            <ul className="flex list-none flex-col gap-2.5">
              {c.links.map((l) => (
                <li key={l.label}>
                  <a href={l.href} className="footer-link no-underline transition-colors">
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>
      <div className="mx-auto max-w-[1120px] mt-10 border-t pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 footer-bottom" style={{ borderColor: 'var(--line-soft)' }}>
        <p className="text-[.8rem] order-2 sm:order-1 footer-built">
          {t.footer.built}
        </p>
        <div className="flex flex-wrap items-center gap-3 order-1 sm:order-2">
          <a href={`/assets/CV_Ahmed_Ouarrali_${lang === 'fr' ? 'FR' : 'EN'}.pdf`} download className="btn btn-sm btn-ghost">
            {t.dock.cvFullStack}
          </a>
          <a href="#top" className="no-underline text-[.78rem] font-mono-d tracking-[.06em] back-to-top">{t.footer.top}</a>
        </div>
      </div>
    </footer>
  );
}

const STICKY_SECTIONS = ['what-i-do', 'work', 'experience', 'education', 'behind', 'about', 'contact'];

// Reserve space for below-fold chunks on slow networks: avoids a flash of
// empty page + layout shift when lazy sections stream in. Pure decoration.
function BelowFoldFallback() {
  return (
    <div className="below-fold-fallback" aria-hidden="true">
      <span className="bff-kicker" />
      <span className="bff-title" />
      <span className="bff-sub" />
      <div className="bff-grid">
        <span /><span /><span /><span />
      </div>
    </div>
  );
}

// Own component so the per-frame progress value re-renders only this 2px bar,
// not the entire page tree (was: useProgress() inside Site, which re-rendered
// on every scroll frame, the main mobile jank source).
function ProgressBar() {
  const progress = useProgress();
  const scale = Math.min(1, Math.max(0, progress / 100));
  return <div id="progress" style={{ transform: `scaleX(${scale})` }} aria-hidden="true" />;
}

function Site() {
  const { t } = useLang();
  const { theme, toggle } = useTheme();
  const showTop = useBackToTop();
  const active = useActiveSection(STICKY_SECTIONS);
  useHashScroll();
  const [paletteOpen, setPaletteOpen] = useState(false);
  const pendingPaletteNavRef = useRef<string | null>(null);

  const closePalette = (pendingHash?: string) => {
    if (pendingHash) pendingPaletteNavRef.current = pendingHash;
    setPaletteOpen(false);
  };

  // The palette unmounts when its close animation ends; navigate afterwards so
  // the scroll lock and focus return have already been cleared.
  useEffect(() => {
    if (paletteOpen) return;
    const target = pendingPaletteNavRef.current;
    if (!target) return;
    pendingPaletteNavRef.current = null;
    if (window.location.hash === target) {
      if (target.startsWith('#case-')) {
        window.dispatchEvent(new Event('hashchange'));
      } else {
        document.getElementById(target.slice(1))?.scrollIntoView();
      }
      return;
    }
    window.location.hash = target;
  }, [paletteOpen]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.repeat) return;
      if (!(event.metaKey || event.ctrlKey) || event.altKey || event.shiftKey) return;
      if (event.key.toLowerCase() !== 'k') return;
      if (paletteOpen) return;
      if (document.querySelector('dialog[open]')) return;
      const target = event.target as HTMLElement | null;
      if (target && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))) return;
      event.preventDefault();
      setPaletteOpen(true);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [paletteOpen]);

  return (
    <>
      <a href="#main" className="skip-link">{t.nav.skipToContent}</a>
      <div className="folio-grid" aria-hidden="true" />
      <div className="folio-frame" aria-hidden="true" />
      <ProgressBar />
      <div className="grain" aria-hidden="true" />
      <TopPills theme={theme} onToggle={toggle} onOpenPalette={() => setPaletteOpen(true)} />
      <Dock active={active} />
      <main id="main" tabIndex={-1} className="relative z-[1]">
        <PrintMasthead />
        <Hero />
        <Suspense fallback={<BelowFoldFallback />}>
          <WhatIDo />
          <Work />
          <Experience />
          <Education />
          <BehindTheWork />
          <AboutMe />
          <Contact />
        </Suspense>
      </main>
      <button
        id="toTop"
        aria-label={t.dock.backToTop}
        title={t.dock.backToTop}
        onClick={() => {
          // CSS smooth scrolling already respects reduced-motion; the JS API
          // does not, so choose explicitly here.
          const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
          window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
          // Move focus to the hero heading so keyboard and screen-reader users
          // land at the top instead of on a now off-screen floating button.
          document.getElementById('hero-title')?.focus({ preventScroll: true });
        }}
        className={showTop ? 'show' : ''}
      />
      <Footer />
      {paletteOpen && (
        <CommandPalette theme={theme} onToggleTheme={toggle} onClose={closePalette} />
      )}
    </>
  );
}

export default function App() {
  return (
    <LangProvider>
      <ErrorBoundary>
        <MagneticCursor>
          <Site />
        </MagneticCursor>
      </ErrorBoundary>
    </LangProvider>
  );
}
