import { useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import TopLayerCursor from './TopLayerCursor';
import UiIcon from './UiIcon';
import { useAnimatedDialogClose } from '../hooks';
import { useLang, PROJECT_CONFIG, PROJECT_IDS, PROJECT_TAGS, type Lang } from '../i18n-data';
import { copyText } from '../lib/clipboard';
import { SITE_EMAIL, SITE_GITHUB_LABEL, SITE_GITHUB_URL, SITE_LINKEDIN_LABEL, SITE_LINKEDIN_URL } from '../lib/site';

type PaletteGroup = 'sections' | 'projects' | 'actions' | 'documents';
type PaletteAction = 'copy-email' | 'switch-language' | 'toggle-theme';

type PaletteItem = {
  key: string;
  label: string;
  meta?: string;
  ariaLabel?: string;
  search: string;
  hash?: string;
  href?: string;
  action?: PaletteAction;
  download?: boolean;
  external?: boolean;
};

type PaletteGroupEntry = { id: PaletteGroup; label: string; items: PaletteItem[] };

type CommandPaletteProps = {
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  onClose: (pendingHash?: string) => void;
};

const normalize = (value: string) => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

const tokenize = (value: string) => {
  const normalized = normalize(value.trim());
  return normalized ? normalized.split(/\s+/).filter(Boolean) : [];
};

const matchesTokens = (item: PaletteItem, tokens: string[]) => {
  if (tokens.length === 0) return true;
  const haystack = normalize(item.search);
  return tokens.every((token) => haystack.includes(token));
};

const filterGroups = (groups: PaletteGroupEntry[], query: string): PaletteGroupEntry[] => {
  const tokens = tokenize(query);
  return groups
    .map((group) => ({ ...group, items: group.items.filter((item) => matchesTokens(item, tokens)) }))
    .filter((group) => group.items.length > 0);
};

type HighlightRange = { start: number; end: number };

// Fold each code point and keep its source index so a match on the
// accent-stripped query can be sliced back out of the visible label.
const foldWithMap = (value: string) => {
  let folded = '';
  const map: number[] = [];
  for (let index = 0; index < value.length; index += 1) {
    const char = normalize(value[index]);
    for (let offset = 0; offset < char.length; offset += 1) {
      folded += char[offset];
      map.push(index);
    }
  }
  return { folded, map };
};

const findHighlightRanges = (text: string, tokens: string[]): HighlightRange[] => {
  if (tokens.length === 0 || !text) return [];
  const { folded, map } = foldWithMap(text);
  const ranges: HighlightRange[] = [];
  tokens.forEach((token) => {
    if (!token) return;
    let from = 0;
    while (from <= folded.length - token.length) {
      const hit = folded.indexOf(token, from);
      if (hit < 0) break;
      ranges.push({
        start: map[hit],
        end: map[hit + token.length - 1] + 1,
      });
      from = hit + token.length;
    }
  });
  if (ranges.length === 0) return [];
  ranges.sort((a, b) => a.start - b.start || a.end - b.end);
  const merged: HighlightRange[] = [];
  ranges.forEach((range) => {
    const last = merged[merged.length - 1];
    if (last && range.start <= last.end) {
      last.end = Math.max(last.end, range.end);
    } else {
      merged.push({ ...range });
    }
  });
  return merged;
};

const highlightText = (text: string, tokens: string[]): ReactNode => {
  const ranges = findHighlightRanges(text, tokens);
  if (ranges.length === 0) return text;
  const parts: ReactNode[] = [];
  let cursor = 0;
  ranges.forEach((range, index) => {
    if (range.start > cursor) parts.push(text.slice(cursor, range.start));
    parts.push(
      <mark key={`${range.start}-${index}`} className="cp-mark">
        {text.slice(range.start, range.end)}
      </mark>,
    );
    cursor = range.end;
  });
  if (cursor < text.length) parts.push(text.slice(cursor));
  return parts;
};

const DOCUMENTS: { labelKey: 'cvFullStack' | 'cvQA'; code: 'EN' | 'FR'; langName: string; file: string }[] = [
  { labelKey: 'cvFullStack', code: 'EN', langName: 'English', file: 'CV_Ahmed_Ouarrali_EN.pdf' },
  { labelKey: 'cvFullStack', code: 'FR', langName: 'Fran\u00e7ais', file: 'CV_Ahmed_Ouarrali_FR.pdf' },
  { labelKey: 'cvQA', code: 'EN', langName: 'English', file: 'CV_Ahmed_Ouarrali_QA_EN.pdf' },
  { labelKey: 'cvQA', code: 'FR', langName: 'Fran\u00e7ais', file: 'CV_Ahmed_Ouarrali_QA_FR.pdf' },
];

export default function CommandPalette({ theme, onToggleTheme, onClose }: CommandPaletteProps) {
  const { t, lang, setLang } = useLang();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const copyTimerRef = useRef<number | null>(null);
  const pendingHashRef = useRef<string | null>(null);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const [copied, setCopied] = useState(false);
  const [announce, setAnnounce] = useState('');

  useEffect(() => {
    const dialog = dialogRef.current;
    const root = document.documentElement;
    const returnFocus = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = 'hidden';
    root.classList.add('has-project-dialog');
    if (dialog && !dialog.open) dialog.showModal();
    inputRef.current?.focus();

    return () => {
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
      document.body.style.overflow = previousOverflow;
      root.classList.remove('has-project-dialog');
      // Do not let focus restoration undo an anchor scroll or case-study open.
      returnFocus?.focus({ preventScroll: true });
    };
  }, []);

  const requestClose = useAnimatedDialogClose(dialogRef);

  // While the palette is open, the same shortcut closes it. App skips its own
  // open handler whenever this dialog is in the DOM, so the two never race.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.repeat || event.defaultPrevented) return;
      if (!(event.metaKey || event.ctrlKey) || event.altKey || event.shiftKey) return;
      if (event.key.toLowerCase() !== 'k') return;
      event.preventDefault();
      requestClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [requestClose]);

  const handleDialogClose = () => {
    const pending = pendingHashRef.current;
    pendingHashRef.current = null;
    onClose(pending ?? undefined);
  };

  const nextLang: Lang = lang === 'en' ? 'fr' : 'en';
  const nextLangName = nextLang === 'fr' ? 'Fran\u00e7ais' : 'English';
  const themeMeta = theme === 'dark'
    ? (lang === 'fr' ? 'Clair' : 'Light')
    : (lang === 'fr' ? 'Sombre' : 'Dark');

  const handleCopyEmail = () => {
    setCopied(true);
    setAnnounce(t.palette.emailCopied);
    if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => {
      copyTimerRef.current = null;
      setCopied(false);
    }, 2000);
    void copyText(SITE_EMAIL, dialogRef.current);
  };

  const sectionDefs: { hash: string; label: string; keywords: string }[] = [
    { hash: '#top', label: t.dock.home, keywords: 'home accueil top start debut' },
    { hash: '#what-i-do', label: t.whatIDo.title, keywords: `${t.nav.whatIDo} ${t.dock.whatIDo} capabilities` },
    { hash: '#work', label: t.work.title, keywords: `${t.nav.work} ${t.dock.work} selected work projects` },
    { hash: '#experience', label: t.exp.title, keywords: `${t.nav.experience} career parcours` },
    { hash: '#education', label: t.edu.title, keywords: 'education formation studies' },
    { hash: '#behind', label: t.behind.title, keywords: `${t.nav.behind} stack technologies tools` },
    { hash: '#about', label: t.aboutMe.title, keywords: 'about a propos profil profile' },
    { hash: '#contact', label: t.dock.contact, keywords: `${t.nav.contact} message email` },
  ];

  const sectionItems: PaletteItem[] = sectionDefs.map((section) => ({
    key: `section-${section.hash}`,
    label: section.label,
    meta: section.hash,
    search: `${section.label} ${section.keywords} ${section.hash}`,
    hash: section.hash,
  }));

  const projectItems: PaletteItem[] = PROJECT_IDS.map((id) => {
    const project = t.work.projects[id];
    const config = PROJECT_CONFIG[id];
    return {
      key: `project-${id}`,
      label: project.title,
      meta: project.year,
      search: [
        project.title, project.kind, project.year, project.description, project.cardRole ?? '',
        ...PROJECT_TAGS[id],
        ...project.stack.flatMap((row) => [row.area, row.tools]),
        config.caseSlug,
      ].join(' '),
      hash: `#case-${config.caseSlug}`,
    };
  });

  const actionItems: PaletteItem[] = [
    {
      key: 'copy-email',
      label: copied ? t.palette.emailCopied : t.palette.copyEmail,
      meta: SITE_EMAIL,
      search: `copy email address copier adresse e-mail ${t.palette.copyEmail} ${t.palette.emailCopied} ${SITE_EMAIL}`,
      action: 'copy-email',
    },
    {
      key: 'github',
      label: t.palette.openGithub,
      meta: SITE_GITHUB_LABEL,
      search: `github profile profil code ${t.palette.openGithub} ${SITE_GITHUB_LABEL}`,
      href: SITE_GITHUB_URL,
      external: true,
    },
    {
      key: 'linkedin',
      label: t.palette.openLinkedin,
      meta: SITE_LINKEDIN_LABEL,
      search: `linkedin profile profil reseau network ${t.palette.openLinkedin} ${SITE_LINKEDIN_LABEL}`,
      href: SITE_LINKEDIN_URL,
      external: true,
    },
    {
      key: 'language',
      label: lang === 'en' ? t.palette.switchToFr : t.palette.switchToEn,
      meta: nextLang.toUpperCase(),
      search: `language langue switch ${nextLang} ${nextLangName} ${lang === 'en' ? t.palette.switchToFr : t.palette.switchToEn}`,
      action: 'switch-language',
    },
    {
      key: 'theme',
      label: theme === 'dark' ? t.dock.toggleLight : t.dock.toggleDark,
      meta: themeMeta,
      search: `theme mode ${theme} light dark clair sombre ${t.dock.toggleLight} ${t.dock.toggleDark}`,
      action: 'toggle-theme',
    },
  ];

  const documentItems: PaletteItem[] = DOCUMENTS.map((doc) => {
    const label = t.dock[doc.labelKey];
    return {
      key: `document-${doc.file}`,
      label,
      meta: `${doc.code} PDF`,
      ariaLabel: `${label}, ${doc.langName}, PDF`,
      search: `${label} ${t.dock.resume} ${doc.code} ${doc.langName} cv pdf resume curriculum ${doc.file}`,
      href: `/assets/${doc.file}`,
      download: true,
    };
  });

  const groups: PaletteGroupEntry[] = [
    { id: 'sections', label: t.palette.sections, items: sectionItems },
    { id: 'projects', label: t.palette.projects, items: projectItems },
    { id: 'actions', label: t.palette.actions, items: actionItems },
    { id: 'documents', label: t.palette.documents, items: documentItems },
  ];

  const filteredGroups = filterGroups(groups, query);
  const queryTokens = tokenize(query);
  let cursor = 0;
  const indexedGroups = filteredGroups.map((group) => ({
    ...group,
    entries: group.items.map((item) => ({ item, index: cursor++ })),
  }));
  const flatItems = indexedGroups.flatMap((group) => group.entries.map((entry) => entry.item));
  const total = flatItems.length;
  const safeIndex = total === 0 ? -1 : Math.min(Math.max(activeIndex, 0), total - 1);

  useEffect(() => {
    const container = listRef.current;
    if (!container || safeIndex < 0) return;
    const el = container.querySelector<HTMLElement>(`[data-index="${safeIndex}"]`);
    if (!el) return;
    const item = el.getBoundingClientRect();
    const box = container.getBoundingClientRect();
    const margin = 6;
    if (item.top < box.top + margin) container.scrollTop -= box.top + margin - item.top;
    else if (item.bottom > box.bottom - margin) container.scrollTop += item.bottom - (box.bottom - margin);
  }, [safeIndex, query]);

  const moveActive = (delta: number) => {
    if (total === 0) return;
    setActiveIndex((prev) => {
      const base = prev < 0 || prev >= total ? 0 : prev;
      return (base + delta + total) % total;
    });
  };

  const activate = (item: PaletteItem, index: number) => {
    if (dialogRef.current?.classList.contains('is-closing')) return;
    if (item.action === 'copy-email') {
      handleCopyEmail();
      inputRef.current?.focus({ preventScroll: true });
      return;
    }
    if (item.action === 'switch-language') {
      setLang(nextLang);
      requestClose();
      return;
    }
    if (item.action === 'toggle-theme') {
      onToggleTheme();
      requestClose();
      return;
    }
    if (item.hash) {
      pendingHashRef.current = item.hash;
      requestClose();
      return;
    }
    // Anchor rows (CV downloads and external profiles) keep native link semantics.
    if (item.href) listRef.current?.querySelector<HTMLElement>(`[data-index="${index}"]`)?.click();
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
          'a[href]:not([tabindex="-1"]), button:not([disabled]):not([tabindex="-1"]), input:not([disabled]):not([tabindex="-1"]), [tabindex]:not([tabindex="-1"])',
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
      return;
    }
    if (event.target !== inputRef.current) return;
    if (event.nativeEvent.isComposing) return;
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      moveActive(1);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      moveActive(-1);
    } else if (event.key === 'Home') {
      event.preventDefault();
      if (total > 0) setActiveIndex(0);
    } else if (event.key === 'End') {
      event.preventDefault();
      if (total > 0) setActiveIndex(total - 1);
    } else if (event.key === 'Enter') {
      event.preventDefault();
      if (safeIndex >= 0) activate(flatItems[safeIndex], safeIndex);
    }
  };

  return createPortal(
    <dialog
      ref={dialogRef}
      className="command-palette"
      aria-label={t.palette.label}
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
      <div className="cp-panel">
        <div className="cp-search">
          <svg className="cp-search-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" strokeLinejoin="miter">
            <circle cx="11" cy="11" r="7.5" />
            <path d="M21 21l-4.6-4.6" />
          </svg>
          <input
            ref={inputRef}
            className="cp-input"
            type="text"
            role="combobox"
            aria-expanded={total > 0}
            aria-controls={total > 0 ? 'palette-list' : undefined}
            aria-activedescendant={safeIndex >= 0 ? `palette-opt-${safeIndex}` : undefined}
            aria-autocomplete="list"
            aria-label={t.palette.placeholder}
            placeholder={t.palette.placeholder}
            value={query}
            onChange={(event) => {
              const next = event.target.value;
              setQuery(next);
              setActiveIndex(0);
              const count = filterGroups(groups, next).reduce((sum, group) => sum + group.items.length, 0);
              setAnnounce(count === 0 ? t.palette.empty : t.palette.results.replace('{count}', String(count)));
            }}
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            spellCheck={false}
          />
          <button type="button" className="cp-close" onClick={requestClose} aria-label={t.work.close}>
            <UiIcon name="close" />
          </button>
        </div>
        {total > 0 ? (
          <div ref={listRef} id="palette-list" className="cp-results" role="listbox" aria-label={t.palette.label}>
            {indexedGroups.map((group) => (
              <div key={group.id} role="group" aria-labelledby={`palette-group-${group.id}`} className="cp-group">
                <p id={`palette-group-${group.id}`} className="cp-group-label">{group.label}</p>
                {group.entries.map(({ item, index }) => item.href ? (
                  <a
                    key={item.key}
                    id={`palette-opt-${index}`}
                    data-index={index}
                    role="option"
                    aria-selected={index === safeIndex}
                    aria-label={item.ariaLabel}
                    tabIndex={-1}
                    className="cp-item"
                    href={item.href}
                    download={item.download ? '' : undefined}
                    target={item.external ? '_blank' : undefined}
                    rel={item.external ? 'noopener noreferrer' : undefined}
                    onPointerMove={(event) => {
                      if (event.pointerType === 'mouse' && index !== safeIndex) setActiveIndex(index);
                    }}
                    onClick={requestClose}
                  >
                    <span className="cp-item-label">{highlightText(item.label, queryTokens)}</span>
                    {item.meta && <span className="cp-meta">{highlightText(item.meta, queryTokens)}</span>}
                  </a>
                ) : (
                  <button
                    key={item.key}
                    id={`palette-opt-${index}`}
                    data-index={index}
                    type="button"
                    role="option"
                    aria-selected={index === safeIndex}
                    aria-label={item.ariaLabel}
                    tabIndex={-1}
                    className="cp-item"
                    onPointerMove={(event) => {
                      if (event.pointerType === 'mouse' && index !== safeIndex) setActiveIndex(index);
                    }}
                    onClick={() => activate(item, index)}
                  >
                    <span className="cp-item-label">{highlightText(item.label, queryTokens)}</span>
                    {item.meta && <span className="cp-meta">{highlightText(item.meta, queryTokens)}</span>}
                  </button>
                ))}
              </div>
            ))}
          </div>
        ) : (
          <p className="cp-empty">{t.palette.empty}</p>
        )}
        <div className="cp-foot" aria-hidden="true">
          <span><kbd>&uarr;</kbd><kbd>&darr;</kbd>{t.palette.hintMove}</span>
          <span><kbd>&crarr;</kbd>{t.palette.hintSelect}</span>
          <span><kbd>esc</kbd>{t.palette.hintClose}</span>
        </div>
      </div>
      <p className="sr-only" role="status" aria-live="polite" aria-atomic="true">{announce}</p>
      <TopLayerCursor />
    </dialog>,
    document.body,
  );
}
