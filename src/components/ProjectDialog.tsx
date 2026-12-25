import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import ProjectLightbox from './ProjectLightbox';
import TopLayerCursor from './TopLayerCursor';
import UiIcon from './UiIcon';
import { useAnimatedDialogClose, useImageStatus } from '../hooks';
import { useLang, type ProjectGalleryImageT, type ProjectT } from '../i18n-data';

type ProjectDialogProps = {
  project: ProjectT;
  gallery: ProjectGalleryImageT[];
  position: number;
  total: number;
  onPrev: () => void;
  onNext: () => void;
  onClose: () => void;
  onDiscuss: (title: string) => void;
};

function GalleryShot({ shot, onOpen }: { shot: ProjectGalleryImageT; onOpen: () => void }) {
  const { t, lang } = useLang();
  const image = useImageStatus(shot.src);

  return (
    <figure className="pd-shot">
      <button
        type="button"
        className="pd-shot-open"
        onClick={onOpen}
        aria-label={`${t.work.enlarge}: ${shot.label[lang]}`}
        aria-busy={image.status === 'loading'}
      >
        {image.status === 'loading' && <span className="media-skeleton" aria-hidden="true" />}
        {image.status === 'error' ? (
          <span
            className="media-error media-error--shot"
            style={{ aspectRatio: `${shot.width} / ${shot.height}` }}
          >
            <span className="media-error-label" role="img" aria-label={`${shot.alt[lang]}. ${t.work.imageUnavailable}`}>
              {t.work.imageUnavailable}
            </span>
          </span>
        ) : (
          <img
            src={image.url}
            width={shot.width}
            height={shot.height}
            alt={shot.alt[lang]}
            loading="lazy"
            decoding="async"
            onLoad={image.onLoad}
            onError={image.onError}
          />
        )}
        <span className="pd-shot-zoom" aria-hidden="true">&#8599;</span>
      </button>
      {image.status === 'error' && (
        <button type="button" className="media-retry media-retry--shot" onClick={image.retry}>
          {t.work.retryImage}
        </button>
      )}
      <figcaption>{shot.label[lang]}</figcaption>
    </figure>
  );
}

export default function ProjectDialog({ project, gallery, position, total, onPrev, onNext, onClose, onDiscuss }: ProjectDialogProps) {
  const { t } = useLang();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [activeShotIndex, setActiveShotIndex] = useState<number | null>(null);
  const activeShot = activeShotIndex === null ? null : gallery[activeShotIndex] ?? null;
  const linkExternal = project.linkHref ? /^https?:\/\//.test(project.linkHref) : false;

  useEffect(() => {
    const dialog = dialogRef.current;
    const root = document.documentElement;
    const returnFocus = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = 'hidden';
    root.classList.add('has-project-dialog');
    if (dialog && !dialog.open) dialog.showModal();
    closeRef.current?.focus();

    return () => {
      document.body.style.overflow = previousOverflow;
      root.classList.remove('has-project-dialog');
      // Do not let focus restoration undo an anchor scroll (e.g. Discuss).
      returnFocus?.focus({ preventScroll: true });
    };
  }, []);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0 });
  }, [project.title]);

  const requestClose = useAnimatedDialogClose(dialogRef);

  return createPortal(
    <dialog
      ref={dialogRef}
      className="project-dialog"
      aria-labelledby="project-dialog-title"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) requestClose();
      }}
      onCancel={(event) => {
        event.preventDefault();
        if (activeShotIndex !== null) {
          setActiveShotIndex(null);
        } else {
          requestClose();
        }
      }}
      onKeyDown={(event) => {
        if (event.currentTarget.classList.contains('is-closing')) return;
        if (event.key === 'Tab' && activeShotIndex === null) {
          const dialog = dialogRef.current;
          if (!dialog) return;
          const focusables = Array.from(dialog.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])'))
            .filter((el) => el.offsetParent !== null);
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
        if (activeShotIndex !== null || position < 0) return;
        if (event.key === 'ArrowLeft') {
          event.preventDefault();
          onPrev();
        } else if (event.key === 'ArrowRight') {
          event.preventDefault();
          onNext();
        }
      }}
    >
      <div className="pd-panel">
        <div className="pd-head">
          <div className="pd-head-main">
            <p className="pd-kicker">{project.kind} &middot; {project.year}</p>
            <h2 id="project-dialog-title" className="pd-title font-serif-d">{project.title}</h2>
          </div>
          <div className="pd-head-actions">
            {position >= 0 && (
              <div className="pd-navgroup">
                <span className="pd-count" aria-hidden="true">
                  {String(position + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
                </span>
                <button type="button" className="pd-nav" onClick={onPrev} aria-label={t.work.previousProject}>
                  <UiIcon name="prev" />
                </button>
                <button type="button" className="pd-nav" onClick={onNext} aria-label={t.work.nextProject}>
                  <UiIcon name="next" />
                </button>
              </div>
            )}
            <button ref={closeRef} type="button" className="pd-close" onClick={requestClose} aria-label={t.work.close}>
              <UiIcon name="close" />
            </button>
          </div>
        </div>

        <div ref={scrollRef} className="pd-scroll">
          <p className="pd-desc">{project.description}</p>

          <div className="pd-problem">
            <p className="pd-label">{t.work.problemLabel}</p>
            <p>{project.problem}</p>
          </div>

          {(project.role || project.architecture || project.quality) && (
            <div className="pd-case">
              {project.role && (
                <div>
                  <p className="pd-label">{t.work.roleLabel}</p>
                  <p>{project.role}</p>
                </div>
              )}
              {project.architecture && (
                <div>
                  <p className="pd-label">{t.work.architectureLabel}</p>
                  <p>{project.architecture}</p>
                </div>
              )}
              {project.quality && (
                <div>
                  <p className="pd-label">{t.work.qualityLabel}</p>
                  <p>{project.quality}</p>
                </div>
              )}
            </div>
          )}

          <div className="pd-notes">
            <div>
              <p className="pd-label">{t.work.approachLabel}</p>
              <p>{project.highlight}</p>
            </div>
            {project.result && (
              <div>
                <p className="pd-label">{t.work.outcomeLabel}</p>
                <p>{project.result}</p>
              </div>
            )}
          </div>

          {project.decisions && project.decisions.length > 0 && (
            <div className="pd-decisions">
              <p className="pd-label">{t.work.decisionsLabel}</p>
              <ul>
                {project.decisions.map((decision) => (
                  <li key={decision}>{decision}</li>
                ))}
              </ul>
            </div>
          )}

          {project.differently && project.differently.length > 0 && (
            <div className="pd-differently">
              <p className="pd-label">{t.work.differentlyLabel}</p>
              <ul>
                {project.differently.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
              {project.differentlyHref && (
                <a className="pd-differently-link" href={project.differentlyHref} target="_blank" rel="noopener noreferrer">
                  {t.work.caseStudyFacts}<span aria-hidden="true">&rarr;</span>
                </a>
              )}
            </div>
          )}

          <div className="pd-stack">
            <p className="pd-label" id="project-dialog-stack-label">{t.work.stackLabel}</p>
            <table aria-labelledby="project-dialog-stack-label">
              <thead>
                <tr>
                  <th scope="col">{t.work.stackAreaLabel}</th>
                  <th scope="col">{t.work.stackToolsLabel}</th>
                </tr>
              </thead>
              <tbody>
                {project.stack.map((row) => (
                  <tr key={row.area}>
                    <th scope="row">{row.area}</th>
                    <td>{row.tools}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {project.links && project.links.length > 0 && (
            <div className="pd-links">
              {project.links.map((link) => (
                <a key={link.href} href={link.href} target="_blank" rel="noopener noreferrer">
                  {link.label}<span aria-hidden="true">&rarr;</span>
                </a>
              ))}
            </div>
          )}

          {gallery.length > 0 && (
            <>
              <div className="pd-gallery-head">
                <p className="pd-label">{t.work.screensLabel}</p>
                <span aria-hidden="true">{gallery.length}</span>
              </div>
              <p className="pd-gallery-note">{t.work.galleryNote}</p>
              <div className="pd-gallery">
                {gallery.map((shot, shotIndex) => (
                  <GalleryShot key={shot.src} shot={shot} onOpen={() => setActiveShotIndex(shotIndex)} />
                ))}
              </div>
            </>
          )}

          <div className="pd-actions">
            {project.linkHref && (
              <a
                className="btn btn-ghost btn-sm"
                href={project.linkHref}
                target={linkExternal ? '_blank' : undefined}
                rel={linkExternal ? 'noopener noreferrer' : undefined}
              >
                {project.linkLabel}
              </a>
            )}
            <button type="button" className="btn btn-gold btn-sm" onClick={() => onDiscuss(project.title)}>
              {t.work.discuss}
            </button>
          </div>
        </div>
      </div>
      {activeShotIndex === null && <TopLayerCursor />}
      {activeShot && activeShotIndex !== null && (
        <ProjectLightbox
          shot={activeShot}
          position={activeShotIndex}
          total={gallery.length}
          onPrev={() => setActiveShotIndex((current) => current === null ? null : (current - 1 + gallery.length) % gallery.length)}
          onNext={() => setActiveShotIndex((current) => current === null ? null : (current + 1) % gallery.length)}
          onClose={() => setActiveShotIndex(null)}
        />
      )}
    </dialog>,
    document.body,
  );
}
