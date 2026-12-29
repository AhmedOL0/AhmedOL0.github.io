import { useEffect, useId, useRef, useState, type ReactNode, type TouchEvent } from 'react';
import Section from './Section';
import ProjectDialog from './ProjectDialog';
import UiIcon from './UiIcon';
import { useImageStatus } from '../hooks';
import { useLang } from '../i18n-data';
import { PROJECT_CONFIG, PROJECT_GALLERIES, PROJECT_GROUPS, PROJECT_IDS, PROJECT_TAGS, PROJECT_THUMBS, thumbTitle, type ProjectGalleryImageT, type ProjectId, type WorkGroupKey, type WorkGroupMode } from '../i18n-data';
import { SITE_ORIGIN } from '../lib/site';

const isExternal = (href: string) => /^https?:\/\//.test(href);
const DEFAULT_GROUP_MODE: WorkGroupMode = 'problem';
const GROUP_MODES: WorkGroupMode[] = ['stack', 'problem'];

// Keep group order anchored to PROJECT_IDS (not to the surface being rendered),
// then keep each project's existing relative order inside its group.
function groupedProjects(ids: ProjectId[], mode: WorkGroupMode): { key: WorkGroupKey; ids: ProjectId[] }[] {
  const order: WorkGroupKey[] = [];
  for (const id of PROJECT_IDS) {
    const key = PROJECT_GROUPS[id][mode];
    if (!order.includes(key)) order.push(key);
  }
  return order
    .map((key) => ({ key, ids: ids.filter((id) => PROJECT_GROUPS[id][mode] === key) }))
    .filter((group) => group.ids.length > 0);
}

// Readable line icons: one per project, drawn in the thumb's dossier language.
// Decorative only (aria-hidden at render site).
const MOTIFS: Record<ProjectId, ReactNode> = {
  odemlab: (<g><path d="M42 36h36l-3 44H45z" /><path d="M52 36v-6a8 8 0 0 1 16 0v6" /><path d="M94 20l1.8 4.6 4.6 1.8-4.6 1.8-1.8 4.6-1.8-4.6-4.6-1.8 4.6-1.8z" /></g>),
  procure: (<g><rect x="34" y="14" width="42" height="62" rx="4" /><path d="M48 10h14v8H48z" /><path d="M44 36h22 M44 46h22 M44 56h12" /><circle cx="88" cy="62" r="11" /><path d="M83 62l4 4 7-8" /></g>),
  med: (<g><rect x="32" y="24" width="56" height="56" rx="5" /><path d="M46 17v11 M74 17v11 M32 39h56" /><path d="M50 58l9 9 19-21" /></g>),
  fit: (<g><path d="M10 44h100" /><rect x="20" y="32" width="9" height="24" /><rect x="33" y="37" width="7" height="14" /><rect x="80" y="37" width="7" height="14" /><rect x="91" y="32" width="9" height="24" /></g>),
  campus: (<g><rect x="10" y="12" width="26" height="26" /><rect x="18" y="20" width="10" height="10" /><rect x="84" y="12" width="26" height="26" /><rect x="92" y="20" width="10" height="10" /><rect x="10" y="52" width="26" height="26" /><rect x="18" y="60" width="10" height="10" /><rect x="86" y="52" width="12" height="12" /><rect x="86" y="68" width="12" height="12" /><rect x="102" y="52" width="8" height="8" /></g>),
  sum: (<g><path d="M38 6h32l18 18v58H38z" /><path d="M70 6v18h18" /><path d="M48 50h30 M48 60h20" /><circle cx="88" cy="58" r="4" /><path d="M74 54l8-2" /></g>),
  iot: (<g><rect x="42" y="26" width="36" height="36" rx="5" /><rect x="52" y="36" width="16" height="16" /><path d="M34 34h8 M34 44h8 M34 54h8 M78 34h8 M78 44h8 M78 54h8 M50 26v-8 M60 26v-8 M70 26v-8 M50 62v8 M60 62v8 M70 62v8" /></g>),
};

function ThumbMotif({ id }: { id: ProjectId }) {
  return (
    <svg className="thumb-motif" viewBox="0 0 120 88" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      {MOTIFS[id]}
    </svg>
  );
}

export default function Work() {
  const { t } = useLang();
  const [openProject, setOpenProject] = useState<ProjectId | null>(null);
  const [groupMode, setGroupMode] = useState<WorkGroupMode>(DEFAULT_GROUP_MODE);
  const groupLabelId = useId();
  const savedGroupModeRef = useRef<WorkGroupMode | null>(null);
  const fromPageRef = useRef(false);
  const featuredIds = PROJECT_IDS.filter((id) => PROJECT_CONFIG[id].featured);
  const otherIds = PROJECT_IDS.filter((id) => !PROJECT_CONFIG[id].featured);
  const featuredGroups = groupedProjects(featuredIds, groupMode);
  const otherGroups = groupedProjects(otherIds, groupMode);
  const galleryOrder = PROJECT_IDS.filter((id) => PROJECT_GALLERIES[id].length > 0);
  const openPosition = openProject === null ? -1 : galleryOrder.indexOf(openProject);
  const copyFor = (id: ProjectId) => t.work.projects[id];

  const openCaseStudy = (id: ProjectId) => {
    const slug = PROJECT_CONFIG[id].caseSlug;
    fromPageRef.current = true;
    if (window.location.hash !== `#case-${slug}`) {
      window.history.pushState({ caseStudy: slug, fromPage: true }, '', `#case-${slug}`);
    }
    setOpenProject(id);
  };

  const moveProject = (delta: number) => {
    if (openPosition < 0) return;
    const next = galleryOrder[(openPosition + delta + galleryOrder.length) % galleryOrder.length];
    window.history.replaceState({ caseStudy: PROJECT_CONFIG[next].caseSlug, fromPage: fromPageRef.current }, '', `#case-${PROJECT_CONFIG[next].caseSlug}`);
    setOpenProject(next);
  };

  const closeProject = () => {
    if (fromPageRef.current) {
      fromPageRef.current = false;
      setOpenProject(null);
      window.history.back();
      return;
    }
    window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}`);
    setOpenProject(null);
  };

  const discussProject = (title: string) => {
    // Closing through history.back() would race the anchor navigation, so
    // replace the case entry in place, then move to the contact section once
    // the dialog (and its scroll lock/focus return) has unmounted.
    try { sessionStorage.setItem('ao-contact-project', title); } catch { /* ignore */ }
    window.dispatchEvent(new CustomEvent('ao:contact-project', { detail: title }));
    fromPageRef.current = false;
    setOpenProject(null);
    if (window.location.hash.startsWith('#case-')) {
      window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}`);
    }
    window.requestAnimationFrame(() => {
      window.location.hash = 'contact';
    });
  };

  useEffect(() => {
    const syncFromHash = () => {
      const match = window.location.hash.match(/^#case-([a-z0-9-]+)$/i);
      const id = match ? PROJECT_IDS.find((pid) => PROJECT_CONFIG[pid].caseSlug === match[1]) : undefined;
      if (id) {
        setOpenProject(id);
      } else {
        setOpenProject(null);
        fromPageRef.current = false;
      }
    };
    syncFromHash();
    window.addEventListener('popstate', syncFromHash);
    window.addEventListener('hashchange', syncFromHash);
    return () => {
      window.removeEventListener('popstate', syncFromHash);
      window.removeEventListener('hashchange', syncFromHash);
    };
  }, []);

  useEffect(() => {
    const opened = new Set<HTMLDetailsElement>();
    const eager = new Set<HTMLImageElement>();
    const preparePrint = () => {
      document.querySelectorAll<HTMLDetailsElement>('#work details').forEach((el) => {
        if (!el.open) {
          el.open = true;
          opened.add(el);
        }
      });
      // Lazy thumbnails can stay blank in print if they were never scrolled to.
      document.querySelectorAll<HTMLImageElement>('#work img[loading="lazy"]').forEach((img) => {
        img.loading = 'eager';
        eager.add(img);
      });
      // Paper always uses the default problem grouping, then restores the
      // screen choice after printing.
      setGroupMode((current) => {
        if (current !== DEFAULT_GROUP_MODE) savedGroupModeRef.current = current;
        return DEFAULT_GROUP_MODE;
      });
    };
    const restoreAfterPrint = () => {
      opened.forEach((el) => { el.open = false; });
      opened.clear();
      eager.forEach((img) => { img.loading = 'lazy'; });
      eager.clear();
      const savedMode = savedGroupModeRef.current;
      if (savedMode !== null) {
        savedGroupModeRef.current = null;
        setGroupMode(savedMode);
      }
    };
    const printMedia = window.matchMedia('print');
    const onPrintChange = () => {
      if (printMedia.matches) preparePrint();
      else restoreAfterPrint();
    };
    window.addEventListener('beforeprint', preparePrint);
    window.addEventListener('afterprint', restoreAfterPrint);
    printMedia.addEventListener('change', onPrintChange);
    return () => {
      window.removeEventListener('beforeprint', preparePrint);
      window.removeEventListener('afterprint', restoreAfterPrint);
      printMedia.removeEventListener('change', onPrintChange);
    };
  }, []);

  // Flatten groups into keyed siblings so cards keep their local state when
  // the grouping lens changes; group labels are the only nodes swapped.
  const gridItems: ReactNode[] = featuredGroups.flatMap((group, groupIndex) => [
    <p key={`label-${group.key}`} className={`work-group-label${groupIndex > 0 ? ' work-group-label--side' : ''}`}>
      {t.work.groups[group.key]}
    </p>,
    ...group.ids.map((id) => {
      const p = copyFor(id);
      const th = thumbTitle(p);
      const rank = featuredIds.indexOf(id);
      return (
        <Card
          key={id}
          p={p}
          th={th}
          projectId={id}
          thumb={PROJECT_THUMBS[id]}
          tags={PROJECT_TAGS[id]}
          gallery={PROJECT_GALLERIES[id]}
          onExplore={() => openCaseStudy(id)}
          featured={rank === 0}
          layout={rank === 1 ? 'wide' : rank === 2 ? 'narrow' : undefined}
        />
      );
    }),
  ]);
  const otherItems: ReactNode[] = otherGroups.flatMap((group) => [
    <p key={`label-${group.key}`} className="work-group-label work-group-label--row">{t.work.groups[group.key]}</p>,
    ...group.ids.map((id) => {
      const p = copyFor(id);
      return (
        <button
          key={id}
          id={`work-${PROJECT_CONFIG[id].anchor}`}
          type="button"
          className="work-other-row"
          onClick={() => openCaseStudy(id)}
          aria-haspopup="dialog"
        >
          <span className="work-other-year">{p.year}</span>
          <span className="work-other-main">
            <span className="work-other-title">{p.title}</span>
            <span className="work-other-kind">{p.kind}</span>
            {p.linkHref && <span className="work-other-path">{SITE_ORIGIN}{p.linkHref}</span>}
          </span>
        </button>
      );
    }),
  ]);

  return (
    <Section id="work" title={t.work.title} sub={t.work.sub} variant="split">
      <div className="work-controls">
        <div className="work-grouping" role="group" aria-labelledby={groupLabelId}>
          <span id={groupLabelId} className="work-grouping-label">{t.work.groupByLabel}</span>
          {GROUP_MODES.map((mode) => (
            <button
              key={mode}
              type="button"
              className="work-group-tab"
              aria-pressed={groupMode === mode}
              onClick={() => setGroupMode(mode)}
            >
              {mode === 'problem' ? t.work.groupProblem : t.work.groupStack}
            </button>
          ))}
        </div>
      </div>
      <div id="work-grid" className="work-grid work-grid--editorial grid grid-cols-1 gap-4 sm:gap-[22px]">
        {gridItems}
      </div>
      <details className="work-other">
        <summary>
          <span>{t.work.otherTitle}</span>
          <span className="work-other-count">{String(otherIds.length).padStart(2, '0')}</span>
        </summary>
        <div className="work-other-list">
          {otherItems}
        </div>
      </details>
      <p className="note work-footnote">{t.work.walkthroughNote}</p>
      {openProject !== null && (
        <ProjectDialog
          key={openProject}
          project={copyFor(openProject)}
          gallery={PROJECT_GALLERIES[openProject]}
          position={openPosition}
          total={galleryOrder.length}
          onPrev={() => moveProject(-1)}
          onNext={() => moveProject(1)}
          onClose={closeProject}
          onDiscuss={discussProject}
        />
      )}
    </Section>
  );
}

function Card({ p, th, projectId, thumb, tags, gallery, onExplore, featured = false, layout }: { p: { year: string; kind: string; title: string; description: string; highlight: string; result?: string; linkHref?: string; linkLabel?: string; cardRole?: string }; th: { pre: string; em: string; post: string }; projectId: ProjectId; thumb: string; tags: string[]; gallery: ProjectGalleryImageT[]; onExplore: () => void; featured?: boolean; layout?: 'wide' | 'narrow' }) {
  const { t, lang } = useLang();
  const [tagsExpanded, setTagsExpanded] = useState(false);
  const tagsExpandedRef = useRef(tagsExpanded);
  useEffect(() => { tagsExpandedRef.current = tagsExpanded; }, [tagsExpanded]);
  const [shotIndex, setShotIndex] = useState(0);
  const image = useImageStatus(gallery[shotIndex]?.src ?? '');
  const touchRef = useRef<{ x: number; y: number } | null>(null);
  useEffect(() => {
    if (tags.length <= 6) return;
    const printMedia = window.matchMedia('print');
    let saved = false;
    let expandedByPrint = false;
    const expand = () => {
      if (expandedByPrint) return;
      saved = tagsExpandedRef.current;
      expandedByPrint = true;
      setTagsExpanded(true);
    };
    const restore = () => {
      if (!expandedByPrint) return;
      expandedByPrint = false;
      setTagsExpanded(saved);
    };
    const onPrintChange = () => {
      if (printMedia.matches) expand();
      else restore();
    };
    window.addEventListener('beforeprint', expand);
    window.addEventListener('afterprint', restore);
    printMedia.addEventListener('change', onPrintChange);
    return () => {
      window.removeEventListener('beforeprint', expand);
      window.removeEventListener('afterprint', restore);
      printMedia.removeEventListener('change', onPrintChange);
    };
  }, [tags.length]);
  const changeShot = (delta: number) => {
    if (gallery.length < 2) return;
    setShotIndex((prev) => (prev + delta + gallery.length) % gallery.length);
  };
  const onTouchStart = (event: TouchEvent<HTMLDivElement>) => {
    if ((event.target as HTMLElement).closest('button')) return;
    const touch = event.touches[0];
    touchRef.current = { x: touch.clientX, y: touch.clientY };
  };
  const onTouchEnd = (event: TouchEvent<HTMLDivElement>) => {
    const start = touchRef.current;
    touchRef.current = null;
    if (!start || gallery.length < 2) return;
    const touch = event.changedTouches[0];
    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      changeShot(dx < 0 ? 1 : -1);
    }
  };

  return (
    <article
      id={`work-${PROJECT_CONFIG[projectId].anchor}`}
      className={`card${featured ? ' card--featured' : ''}${layout ? ` card--${layout}` : ''}`}
    >
      <div className={`thumb ${thumb}${gallery.length > 0 ? ' thumb--image thumb--carousel' : ''}`} onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
        {gallery.length > 0 ? (
          <>
            <div className={`thumb-stage is-${image.status}`} aria-busy={image.status === 'loading'}>
              {image.status === 'loading' && <span className="media-skeleton" aria-hidden="true" />}
              {image.status === 'error' ? (
                <span className="media-error">
                  <span className="media-error-label" role="img" aria-label={`${gallery[shotIndex].alt[lang]}. ${t.work.imageUnavailable}`}>
                    {t.work.imageUnavailable}
                  </span>
                  <button type="button" className="media-retry" onClick={image.retry}>{t.work.retryImage}</button>
                </span>
              ) : (
                <img
                  key={image.url}
                  className="thumb-img"
                  src={image.url}
                  width={gallery[shotIndex].width}
                  height={gallery[shotIndex].height}
                  alt={gallery[shotIndex].alt[lang]}
                  loading="lazy"
                  decoding="async"
                  onLoad={image.onLoad}
                  onError={image.onError}
                />
              )}
            </div>
            {gallery.length > 1 && (
              <>
                <button type="button" className="thumb-nav thumb-nav--prev" onClick={() => changeShot(-1)} aria-label={t.work.previousScreen}>
                  <UiIcon name="prev" />
                </button>
                <button type="button" className="thumb-nav thumb-nav--next" onClick={() => changeShot(1)} aria-label={t.work.nextScreen}>
                  <UiIcon name="next" />
                </button>
                <div className="thumb-dots" role="group" aria-label={t.work.screensLabel}>
                  {gallery.map((shot, index) => (
                    <button
                      key={shot.src}
                      type="button"
                      className={`thumb-dot${index === shotIndex ? ' active' : ''}`}
                      aria-label={`${index + 1} / ${gallery.length}: ${shot.label[lang]}`}
                      aria-current={index === shotIndex ? 'true' : undefined}
                      onClick={() => setShotIndex(index)}
                    >
                      <span aria-hidden="true" />
                    </button>
                  ))}
                </div>
              </>
            )}
            <span className="thumb-count" aria-live="polite">
              <span className="thumb-count-label">{gallery[shotIndex].label[lang]}</span>
              <span className="thumb-count-index">{String(shotIndex + 1).padStart(2, '0')} / {String(gallery.length).padStart(2, '0')}</span>
            </span>
          </>
        ) : (
          <>
            <ThumbMotif id={projectId} />
            <b>{th.pre}<i>{th.em}</i>{th.post}</b>
          </>
        )}
        <span className="tag-corner">{p.year}</span>
      </div>
      <div className="body flex flex-col gap-1.5 p-3.5 sm:p-[20px_22px_22px] flex-1">
        {featured && <span className="card-featured-label">{t.work.featured}</span>}
        <span className="flag">{p.kind}</span>
        <h3 className="font-serif-d">{p.title}</h3>
        {p.cardRole && (
          <p className="card-role"><span>{t.work.roleLabel}</span>{p.cardRole}</p>
        )}
        <p className="text-[.9rem] leading-[1.65]" style={{ color: 'var(--muted)' }}>{p.description}</p>
        {p.result && (
          <p className="result text-[.82rem] font-medium" style={{ color: 'var(--gold)' }}>
            <span className="result-label">{t.work.outcomeLabel}</span>{p.result}
          </p>
        )}
        <details className="case-notes">
          <summary>{t.work.notesSummary}</summary>
          <div className="engineering-highlight">
            <p className="eh-label">{t.work.approachLabel}</p>
            <p className="eh-text">{p.highlight}</p>
          </div>
        </details>
        <div className="tags flex flex-wrap gap-1.5 mt-1">
          {tags.slice(0, tagsExpanded ? undefined : 6).map((tag) => (
            <span key={tag}>{tag}</span>
          ))}
          {tags.length > 6 && (
            <button
              className="tag-more"
              type="button"
              aria-expanded={tagsExpanded}
              aria-label={tagsExpanded ? t.work.showFewer : t.work.showMoreTags.replace('{count}', String(tags.length - 6))}
              onClick={() => setTagsExpanded((v) => !v)}
            >
              {tagsExpanded ? t.work.showLess : `+${tags.length - 6}`}
            </button>
          )}
        </div>
        {(gallery.length > 0 || p.linkHref) && (
          <div className="card-actions">
            {gallery.length > 0 && (
              <button type="button" className="explore-project" aria-haspopup="dialog" onClick={onExplore}>
                {t.work.explore}<span aria-hidden="true">+</span>
              </button>
            )}
            {p.linkHref && (
              <a
                className="btn btn-ghost btn-sm"
                href={p.linkHref}
                target={isExternal(p.linkHref) ? '_blank' : undefined}
                rel={isExternal(p.linkHref) ? 'noopener noreferrer' : undefined}
              >
                {p.linkLabel}
              </a>
            )}
          </div>
        )}
        <p className="card-print-url">{SITE_ORIGIN}{lang === 'fr' ? '/fr' : ''}/work/{PROJECT_CONFIG[projectId].caseSlug}/</p>
      </div>
    </article>
  );
}
