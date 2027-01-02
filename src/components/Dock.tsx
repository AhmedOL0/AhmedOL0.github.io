import { useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import UiIcon from './UiIcon';
import TopLayerCursor from './TopLayerCursor';
import { useAnimatedDialogClose } from '../hooks';
import { LANGS, useLang } from '../i18n-data';
import { paletteShortcut } from '../lib/platform';

function Icon({ d, filled }: { d: string; filled?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill={filled ? 'currentColor' : 'none'} stroke="currentColor"
      strokeWidth={filled ? 0 : 1.5} strokeLinecap="square" strokeLinejoin="miter"
      style={{ width: 19, height: 19 }}>
      <path d={d} />
    </svg>
  );
}

const P = {
  home: 'M3 10.5 12 3l9 7.5M5 9.5V21h5v-6h4v6h5V9.5',
  work: 'M4 8h16v12H4zM9 8V5h6v3M4 13h16',
  user: 'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z',
  briefcase: 'M4 7h16v11a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7zM9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2',
  code: 'M16 18l6-6-6-6M8 6l-6 6 6 6',
  mail: 'M4 6h16v12H4zM4 7l8 6 8-6',
  search: 'M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zM15.5 15.5l5 5',
  sun: 'M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM12 1v3M12 20v3M1 12h3M20 12h3M4.2 4.2l1.8 1.8M17.3 17.3l1.8 1.8M19.8 4.9l-1.8 1.8M6.3 17.3l-1.8 1.8',
  moon: 'M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z',
  linkedin: 'M6.5 8.8v12M6.5 5.5v.1M11 20.8v-6.5c0-2 1.6-3.5 3.7-3.5s3.8 1.5 3.8 3.5v6.5M11 8.8v2.7',
  github: 'M12 2a10 10 0 0 0-3.2 19.5c.5.1.7-.2.7-.5v-1.7c-2.8.6-3.4-1.2-3.4-1.2-.5-1.2-1.1-1.5-1.1-1.5-.9-.6.1-.6.1-.6 1 .1 1.5 1 1.5 1 .9 1.6 2.4 1.1 3 .9.1-.7.4-1.1.6-1.4-2.2-.3-4.6-1.1-4.6-5 0-1.1.4-2 1-2.7-.1-.2-.4-1.3.1-2.6 0 0 .8-.3 2.7 1a9.4 9.4 0 0 1 5 0c1.9-1.3 2.7-1 2.7-1 .5 1.3.2 2.4.1 2.6.6.7 1 1.6 1 2.7 0 3.9-2.4 4.7-4.6 5 .4.3.7.9.7 1.9v2.8c0 .3.2.6.7.5A10 10 0 0 0 12 2z',
};

export function TopPills({ theme, onToggle, onOpenPalette }: { theme: string; onToggle: () => void; onOpenPalette: () => void }) {
  const { lang, setLang, t } = useLang();
  const wrapRef = useRef<HTMLElement>(null);
  const cvRef = useRef<HTMLDetailsElement>(null);
  const [tp, setTp] = useState<{ text: string; x: number; y: number } | null>(null);
  const [hidden, setHidden] = useState(false);
  const [announce, setAnnounce] = useState(false);
  const langAnnounce = announce ? t.nav.langChanged : '';
  const toggleLabel = theme === 'dark' ? t.dock.toggleLight : t.dock.toggleDark;
  const shortcut = paletteShortcut();

  useEffect(() => {
    let last = window.scrollY, raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const y = window.scrollY;
        // Never hide controls that currently own keyboard focus. Compute the
        // direction before scheduling the update: React may run the updater
        // after `last` has already advanced.
        const focusInside = wrapRef.current?.contains(document.activeElement) ?? false;
        const shouldHide = !focusInside && y > 100 && y > last + 4;
        const shouldShow = y < last - 4;
        setHidden((prev) => (shouldHide ? true : shouldShow ? false : prev));
        last = y;
      });
    };
    document.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      document.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    // Touch screens have no hover: skip the floating tooltip entirely so it
    // cannot stick after a tap.
    if (window.matchMedia('(pointer: coarse)').matches) return;
    // Clamp the tooltip inside the viewport so edge triggers do not overflow.
    const show = (t: HTMLElement) => {
      const r = t.getBoundingClientRect();
      const half = 110; // maxWidth 220 / 2
      const x = Math.min(Math.max(r.left + r.width / 2, half + 8), window.innerWidth - half - 8);
      setTp({ text: t.dataset.tip!, x, y: r.bottom + 8 });
    };
    const over = (e: PointerEvent) => {
      const t = (e.target as HTMLElement).closest('[data-tip]') as HTMLElement | null;
      if (!t) return setTp(null);
      // pointerout fires when crossing into a child: ignore those moves
      if (e.relatedTarget instanceof Node && t.contains(e.relatedTarget)) return;
      show(t);
    };
    const out = (e: PointerEvent) => {
      const t = (e.target as HTMLElement).closest('[data-tip]') as HTMLElement | null;
      if (t && e.relatedTarget instanceof Node && t.contains(e.relatedTarget)) return;
      setTp(null);
    };
    const focusIn = (e: FocusEvent) => {
      const t = (e.target as HTMLElement).closest('[data-tip]') as HTMLElement | null;
      if (t) show(t);
    };
    const focusOut = () => setTp(null);
    el.addEventListener('pointerover', over, { passive: true });
    el.addEventListener('pointerout', out, { passive: true });
    el.addEventListener('focusin', focusIn);
    el.addEventListener('focusout', focusOut);
    return () => {
      el.removeEventListener('pointerover', over);
      el.removeEventListener('pointerout', out);
      el.removeEventListener('focusin', focusIn);
      el.removeEventListener('focusout', focusOut);
    };
  }, []);

  useEffect(() => {
    const close = (event: PointerEvent) => {
      if (cvRef.current?.open && !cvRef.current.contains(event.target as Node)) {
        cvRef.current.open = false;
      }
    };
    document.addEventListener('pointerdown', close);
    return () => document.removeEventListener('pointerdown', close);
  }, []);

  return (
    <>
      <div aria-live="polite" className="sr-only">{langAnnounce}</div>
      <header ref={wrapRef} inert={hidden || undefined} className={`top-right fixed right-5 top-5 z-50 flex max-w-[calc(100vw-2.5rem)] flex-wrap items-center justify-end gap-2 md:right-8${hidden ? ' top-pills-hidden' : ''}`}>
        <div className="langsw" role="group" aria-label={t.dock.lang}>
          {LANGS.map((l) => (
            <button key={l.code} className={lang === l.code ? 'active' : ''} onClick={() => { setLang(l.code); setAnnounce(true); }} aria-pressed={lang === l.code} aria-label={`${l.label}, ${l.aria}`}
              data-tip={l.aria}>
              {l.label}
            </button>
          ))}
        </div>
        <button type="button" onClick={onOpenPalette} aria-label={`${t.palette.open}, ${shortcut.label}`} aria-haspopup="dialog"
          aria-keyshortcuts={shortcut.aria} data-tip={t.palette.open} className="iconbtn palette-trigger">
          <Icon d={P.search} />
          <kbd className="palette-hint" aria-hidden="true">{shortcut.label}</kbd>
        </button>
        <button onClick={onToggle} aria-label={toggleLabel} data-tip={toggleLabel}
          className="iconbtn iconbtn-glass" style={{ border: '1px solid var(--line)', color: 'var(--muted)' }}>
          <span className="theme-icon" aria-hidden="true">
            <span className="theme-icon-sun"><Icon d={P.sun} /></span>
            <span className="theme-icon-moon"><Icon d={P.moon} /></span>
          </span>
        </button>
        <details ref={cvRef} className="cv-menu top-pill">
          <summary className="cv-menu-summary">{t.dock.resume}</summary>
          <div className="cv-menu-panel">
            <p className="cv-menu-label">{t.dock.cvFullStack}</p>
            <a href="/assets/CV_Ahmed_Ouarrali_EN.pdf" download onClick={() => { if (cvRef.current) cvRef.current.open = false; }} aria-label={`${t.dock.cvFullStack} English EN`}>English <span>EN</span></a>
            <a href="/assets/CV_Ahmed_Ouarrali_FR.pdf" download onClick={() => { if (cvRef.current) cvRef.current.open = false; }} aria-label={`${t.dock.cvFullStack} Français FR`}>Français <span>FR</span></a>
            <details className="cv-menu-secondary">
              <summary className="cv-menu-label">{t.dock.cvQA}</summary>
              <a href="/assets/CV_Ahmed_Ouarrali_QA_EN.pdf" download onClick={() => { if (cvRef.current) cvRef.current.open = false; }} aria-label={`${t.dock.cvQA} English EN`}>English <span>EN</span></a>
              <a href="/assets/CV_Ahmed_Ouarrali_QA_FR.pdf" download onClick={() => { if (cvRef.current) cvRef.current.open = false; }} aria-label={`${t.dock.cvQA} Français FR`}>Français <span>FR</span></a>
            </details>
          </div>
        </details>
      </header>
      {tp && createPortal(
        <span role="tooltip" style={{
          position: 'fixed', left: tp.x, top: tp.y, transform: 'translateX(-50%)',
          background: 'var(--ink)', color: 'var(--bg)', fontFamily: 'var(--sans)',
          fontSize: '.72rem', padding: '6px 12px', borderRadius: 'var(--r)',
          maxWidth: 220, textAlign: 'center',
          pointerEvents: 'none', zIndex: 9999, border: '1px solid var(--line)',
        }}>{tp.text}</span>,
        document.body,
      )}
    </>
  );
}

type DockSection = { id: string; href: string; label: string };

function DockContents({
  sections, currentId, onClose, returnFocusRef,
}: {
  sections: DockSection[];
  currentId: string;
  onClose: (pendingHash?: string) => void;
  returnFocusRef: RefObject<HTMLButtonElement | null>;
}) {
  const { t } = useLang();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const pendingHashRef = useRef<string | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    const root = document.documentElement;
    const previousOverflow = document.body.style.overflow;
    const trigger = returnFocusRef.current;

    document.body.style.overflow = 'hidden';
    root.classList.add('has-project-dialog');
    if (dialog && !dialog.open) dialog.showModal();
    closeRef.current?.focus();

    return () => {
      document.body.style.overflow = previousOverflow;
      root.classList.remove('has-project-dialog');
      // WebKit does not focus buttons on mouse click, so return focus to the
      // known trigger instead of relying on the element focused at mount.
      trigger?.focus({ preventScroll: true });
    };
  }, [returnFocusRef]);

  const requestClose = useAnimatedDialogClose(dialogRef);

  const handleDialogClose = () => {
    const pending = pendingHashRef.current;
    pendingHashRef.current = null;
    onClose(pending ?? undefined);
  };

  const onKeyDown = (event: ReactKeyboardEvent<HTMLDialogElement>) => {
    if (event.currentTarget.classList.contains('is-closing')) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      requestClose();
      return;
    }
    if (event.key === 'Tab') {
      const dialog = dialogRef.current;
      if (!dialog) return;
      const focusables = Array.from(
        dialog.querySelectorAll<HTMLElement>(
          'a[href]:not([tabindex="-1"]), button:not([disabled]):not([tabindex="-1"]), [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((el) => el.offsetParent !== null);
      if (focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  };

  return createPortal(
    <dialog
      ref={dialogRef}
      id="dock-contents-sheet"
      className="contents-sheet"
      aria-labelledby="dock-contents-title"
      onClose={handleDialogClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) requestClose();
      }}
      onCancel={(event) => {
        event.preventDefault();
        requestClose();
      }}
      onKeyDown={onKeyDown}
    >
      <div className="cs-panel">
        <div className="cs-head">
          <h2 id="dock-contents-title" className="cs-title">{t.dock.contentsTitle}</h2>
          <button ref={closeRef} type="button" className="cs-close" aria-label={t.dock.contentsClose} onClick={requestClose}>
            <UiIcon name="close" />
          </button>
        </div>
        <nav className="cs-list" aria-label={t.dock.contents}>
          {sections.map((section) => (
            <a
              key={section.id}
              href={section.href}
              className="cs-item"
              aria-current={section.id === currentId ? 'location' : undefined}
              onClick={(event) => {
                event.preventDefault();
                pendingHashRef.current = section.href;
                requestClose();
              }}
            >
              <span className="cs-item-label">{section.label}</span>
              <span className="cs-item-meta" aria-hidden="true">{section.href}</span>
            </a>
          ))}
        </nav>
      </div>
      <TopLayerCursor />
    </dialog>,
    document.body,
  );
}

export default function Dock({ active }: { active: string }) {
  const { t } = useLang();
  const [hidden, setHidden] = useState(false);
  const [contentsOpen, setContentsOpen] = useState(false);
  const pendingContentsNavRef = useRef<string | null>(null);
  const contentsTriggerRef = useRef<HTMLButtonElement>(null);
  const dockRef = useRef<HTMLDivElement>(null);
  const indicatorRef = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    let last = window.scrollY, raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const y = window.scrollY;
        // Never hide controls that currently own keyboard focus. Compute the
        // direction before scheduling the update: React may run the updater
        // after `last` has already advanced.
        const focusInside = dockRef.current?.contains(document.activeElement) ?? false;
        const shouldHide = !focusInside && y > 500 && y > last + 4;
        const shouldShow = y < last - 4;
        setHidden((prev) => (shouldHide ? true : shouldShow ? false : prev));
        last = y;
      });
    };
    document.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      document.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);
  useEffect(() => {
    const dock = dockRef.current, ind = indicatorRef.current;
    if (!dock || !ind) return;
    // Batch the layout reads + writes in one frame: a single
    // getBoundingClientRect pass instead of offsetWidth/offsetLeft
    // reads interleaved with style writes (forced reflow).
    let raf = 0;
    const position = () => {
      raf = 0;
      const btn = dock.querySelector('.dock-item.active') as HTMLElement | null;
      if (!btn || !btn.isConnected) { ind.style.opacity = '0'; return; }
      const dockRect = dock.getBoundingClientRect();
      const btnRect = btn.getBoundingClientRect();
      const w = btnRect.width + 8;
      ind.style.opacity = '1';
      ind.style.width = `${w}px`;
      ind.style.transform = `translate(${btnRect.left - dockRect.left + btnRect.width / 2 - w / 2}px,-50%)`;
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(position);
    };
    schedule();
    // Button positions shift with viewport width: recompute (dock would
    // otherwise point at the pre-resize slot until the section changes).
    window.addEventListener('resize', schedule);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', schedule);
    };
  }, [active]);
  const closeContents = (pendingHash?: string) => {
    if (pendingHash) pendingContentsNavRef.current = pendingHash;
    setContentsOpen(false);
  };
  // The contents sheet unmounts when its close animation ends; apply the
  // selected hash afterwards so scroll lock and focus return are already clear.
  useEffect(() => {
    if (contentsOpen) return;
    const target = pendingContentsNavRef.current;
    if (!target) return;
    pendingContentsNavRef.current = null;
    if (window.location.hash === target) {
      document.getElementById(target.slice(1))?.scrollIntoView();
      return;
    }
    window.location.hash = target;
  }, [contentsOpen]);
  const items = [
    { id: 'top', href: '#top', label: t.dock.home, icon: <Icon d={P.home} /> },
    { id: 'what-i-do', href: '#what-i-do', label: t.nav.whatIDo, icon: <Icon d={P.user} /> },
    { id: 'work', href: '#work', label: t.dock.work, icon: <Icon d={P.work} /> },
    { id: 'experience', href: '#experience', label: t.nav.experience, icon: <Icon d={P.briefcase} /> },
    { id: 'behind', href: '#behind', label: t.nav.behind, icon: <Icon d={P.code} /> },
    { id: 'contact', href: '#contact', label: t.dock.contact, icon: <Icon d={P.mail} /> },
  ];
  const sections: DockSection[] = [
    { id: 'top', href: '#top', label: t.dock.home },
    { id: 'what-i-do', href: '#what-i-do', label: t.nav.whatIDo },
    { id: 'work', href: '#work', label: t.dock.work },
    { id: 'experience', href: '#experience', label: t.nav.experience },
    { id: 'education', href: '#education', label: t.nav.education },
    { id: 'behind', href: '#behind', label: t.nav.behind },
    { id: 'about', href: '#about', label: t.nav.aboutMe },
    { id: 'contact', href: '#contact', label: t.dock.contact },
  ];
  const currentId = active === '' ? 'top' : active;
  const isActive = (id: string) => id === currentId;
  const activeLabel = sections.find((section) => section.id === currentId)?.label ?? t.dock.home;
  return (
    <>
      <div ref={dockRef} inert={hidden || undefined} className={`dock${hidden ? ' dock-hidden' : ''}`} role="navigation" aria-label={t.dock.nav}>
        <span ref={indicatorRef} className="dock-indicator" />
        <button
          ref={contentsTriggerRef}
          type="button"
          className="dock-contents"
          aria-label={`${t.dock.contents}, ${activeLabel}`}
          aria-haspopup="dialog"
          aria-expanded={contentsOpen}
          aria-controls={contentsOpen ? 'dock-contents-sheet' : undefined}
          onClick={() => setContentsOpen(true)}
        >
          <span className="dock-label">
            {activeLabel}
            <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="square" strokeLinejoin="miter">
              <path d="M5 15l7-7 7 7" />
            </svg>
          </span>
        </button>
        {items.map((it) => (
          <a key={it.id} href={it.href} aria-label={it.label}
            data-tip={it.label} data-magnetic
            aria-current={isActive(it.id) ? 'location' : undefined}
            className={`dock-item tip${isActive(it.id) ? ' active' : ''}`}>
            {it.icon}
          </a>
        ))}
        <span className="dock-sep" />
        <a className="dock-social tip" href="https://www.linkedin.com/in/ahmed-ouarrali" target="_blank" rel="noopener noreferrer" aria-label={t.dock.linkedin} data-tip={t.dock.linkedin}>
          <Icon d={P.linkedin} />
        </a>
        <a className="dock-social tip" href="https://github.com/AhmedOL0" target="_blank" rel="noopener noreferrer" aria-label={t.dock.github} data-tip={t.dock.github}>
          <Icon d={P.github} filled />
        </a>
      </div>
      {contentsOpen && (
        <DockContents sections={sections} currentId={currentId} onClose={closeContents} returnFocusRef={contentsTriggerRef} />
      )}
    </>
  );
}
