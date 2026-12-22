import { useEffect, useRef, type TouchEvent } from 'react';
import { createPortal } from 'react-dom';
import TopLayerCursor from './TopLayerCursor';
import { useAnimatedDialogClose, useImageStatus } from '../hooks';
import { useLang, type ProjectGalleryImageT } from '../i18n-data';

type ProjectLightboxProps = {
  shot: ProjectGalleryImageT;
  position: number;
  total: number;
  onPrev: () => void;
  onNext: () => void;
  onClose: () => void;
};

export default function ProjectLightbox({ shot, position, total, onPrev, onNext, onClose }: ProjectLightboxProps) {
  const { t, lang } = useLang();
  const image = useImageStatus(shot.src);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const touchRef = useRef<{ x: number; y: number } | null>(null);
  const onTouchStart = (event: TouchEvent<HTMLDivElement>) => {
    const touch = event.touches[0];
    touchRef.current = { x: touch.clientX, y: touch.clientY };
  };
  const onTouchEnd = (event: TouchEvent<HTMLDivElement>) => {
    const start = touchRef.current;
    touchRef.current = null;
    if (!start || total < 2) return;
    const touch = event.changedTouches[0];
    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      if (dx < 0) onNext(); else onPrev();
    }
  };

  useEffect(() => {
    const dialog = dialogRef.current;
    const returnFocus = document.activeElement as HTMLElement | null;
    if (dialog && !dialog.open) dialog.showModal();
    closeRef.current?.focus();
    return () => returnFocus?.focus({ preventScroll: true });
  }, []);

  const requestClose = useAnimatedDialogClose(dialogRef);

  return createPortal(
    <dialog
      ref={dialogRef}
      className="project-lightbox"
      aria-labelledby="project-lightbox-caption"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) requestClose();
      }}
      onCancel={(event) => {
        event.preventDefault();
        requestClose();
      }}
      onKeyDown={(event) => {
        if (event.currentTarget.classList.contains('is-closing')) return;
        if (event.key === 'Tab') {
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
        if (total < 2) return;
        if (event.key === 'ArrowLeft') {
          event.preventDefault();
          onPrev();
        } else if (event.key === 'ArrowRight') {
          event.preventDefault();
          onNext();
        }
      }}
    >
      <div className="pl-panel">
        <div className="pl-bar">
          <p id="project-lightbox-caption" className="pl-caption" aria-live="polite">{shot.label[lang]}</p>
          <div className="pl-actions">
            <span className="pl-count" aria-hidden="true">
              {String(position + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
            </span>
            {total > 1 && (
              <>
                <button type="button" className="pd-nav" onClick={onPrev} aria-label={t.work.previousScreen}>
                  <span aria-hidden="true">&larr;</span>
                </button>
                <button type="button" className="pd-nav" onClick={onNext} aria-label={t.work.nextScreen}>
                  <span aria-hidden="true">&rarr;</span>
                </button>
              </>
            )}
            <button ref={closeRef} type="button" className="pd-close" onClick={requestClose} aria-label={t.work.close}>
              <span aria-hidden="true">&times;</span>
            </button>
          </div>
        </div>
        <div className="pl-frame" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd} aria-busy={image.status === 'loading'}>
          {image.status === 'loading' && <span className="media-skeleton media-skeleton--lightbox" aria-hidden="true" />}
          {image.status === 'error' ? (
            <span
              className="media-error media-error--lightbox"
              style={{ aspectRatio: `${shot.width} / ${shot.height}` }}
            >
              <span className="media-error-label" role="img" aria-label={`${shot.alt[lang]}. ${t.work.imageUnavailable}`}>
                {t.work.imageUnavailable}
              </span>
              <button type="button" className="media-retry" onClick={image.retry}>{t.work.retryImage}</button>
            </span>
          ) : (
            <img
              key={image.url}
              src={image.url}
              width={shot.width}
              height={shot.height}
              alt={shot.alt[lang]}
              decoding="async"
              onLoad={image.onLoad}
              onError={image.onError}
            />
          )}
        </div>
      </div>
      <TopLayerCursor />
    </dialog>,
    document.body,
  );
}
