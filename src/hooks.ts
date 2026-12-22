import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';
import { flushSync } from 'react-dom';

type ViewTransitionHandle = {
  ready: Promise<void>;
  finished: Promise<void>;
  skipTransition?: () => void;
};
type ViewTransitionDocument = Document & {
  startViewTransition?: (update: () => void | Promise<void>) => ViewTransitionHandle;
};

export function useTheme() {
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    try {
      const saved = localStorage.getItem('ao-theme');
      if (saved === 'light' || saved === 'dark') return saved;
    } catch { /* ignore */ }
    return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
  });
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem('ao-theme', theme);
    } catch { /* ignore */ }
    document.querySelectorAll('meta[name="theme-color"]').forEach((meta) => {
      meta.setAttribute('content', theme === 'dark' ? '#161310' : '#F7F4ED');
    });
  }, [theme]);
  const toggle = () => {
    // Read the DOM attribute rather than the captured state so rapid toggles
    // still alternate after a synchronous View Transition update.
    const current = document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
    const next = current === 'light' ? 'dark' : 'light';
    const apply = () => {
      document.documentElement.setAttribute('data-theme', next);
      setTheme(next);
    };
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const doc = document as ViewTransitionDocument;
    if (!reduce && typeof doc.startViewTransition === 'function') {
      try {
        let applied = false;
        const applyOnce = () => {
          if (applied) return;
          applied = true;
          flushSync(apply);
        };
        const transition = doc.startViewTransition(applyOnce);
        // Some engines defer the update callback while capturing the old
        // frame (observed in WebKit at 2x scale). Never let the theme lag:
        // apply and skip the crossfade if the callback has not run promptly.
        const fallback = window.setTimeout(() => {
          if (applied) return;
          applyOnce();
          try { transition.skipTransition?.(); } catch { /* ignore */ }
        }, 120);
        const clear = () => window.clearTimeout(fallback);
        transition.ready.catch(() => {});
        transition.finished.then(clear, clear);
        return;
      } catch { /* fall through to an instant switch */ }
    }
    apply();
  };
  return { theme, toggle };
}

// Native <dialog> close() snaps out. Keep the element open for one short
// exit animation so the panel and backdrop can fade before it is removed.
export function useAnimatedDialogClose(dialogRef: RefObject<HTMLDialogElement | null>) {
  const timerRef = useRef<number | null>(null);
  const closingRef = useRef(false);

  useEffect(() => () => {
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
  }, []);

  return useCallback(() => {
    const dialog = dialogRef.current;
    if (!dialog || !dialog.open || closingRef.current) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      dialog.close();
      return;
    }
    closingRef.current = true;
    dialog.classList.add('is-closing');
    timerRef.current = window.setTimeout(() => {
      timerRef.current = null;
      closingRef.current = false;
      if (dialog.open) dialog.close();
      dialog.classList.remove('is-closing');
    }, 160);
  }, [dialogRef]);
}

export function useProgress() {
  const [width, setWidth] = useState(0);
  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      // Single layout pass per frame (was: read on every scroll event).
      const h = document.documentElement;
      const max = h.scrollHeight - h.clientHeight;
      setWidth(max > 0 ? (window.scrollY / max) * 100 : 0);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    document.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      document.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);
  return width;
}

export function useActiveSection(ids: readonly string[]) {
  const [active, setActive] = useState('');
  useEffect(() => {
    const visible = new Map<string, boolean>();
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => visible.set(e.target.id, e.isIntersecting));
        // Clear the active marker when no observed section is in the band
        // (for example, back at the hero) instead of keeping the last one.
        setActive(ids.find((id) => visible.get(id)) ?? '');
      },
      { rootMargin: '-40% 0px -55% 0px' },
    );
    const observed = new Set<string>();
    const pickUp = () => {
      // Sections may mount late (React.lazy code-split): pick up newcomers.
      ids.forEach((id) => {
        if (observed.has(id)) return;
        const el = document.getElementById(id);
        if (el) {
          io.observe(el);
          observed.add(id);
        }
      });
    };
    pickUp();
    const mo = new MutationObserver(pickUp);
    mo.observe(document.body, { childList: true, subtree: true });
    return () => {
      io.disconnect();
      mo.disconnect();
    };
  }, [ids]);
  return active;
}

// The below-fold sections are React.lazy. A footer/dock link or a deep link can
// arrive before the target chunk has mounted; the browser only attempts the
// anchor scroll once, so retry as soon as the element appears.
export function useHashScroll() {
  useEffect(() => {
    let observer: MutationObserver | null = null;
    let targetId = '';
    let correctionTimer = 0;
    let renderTimer = 0;
    let deadline = 0;

    const stop = () => {
      observer?.disconnect();
      observer = null;
    };

    const clearCorrection = () => {
      if (correctionTimer) {
        clearTimeout(correctionTimer);
        correctionTimer = 0;
      }
    };

    // content-visibility:auto sections above the target are measured with an
    // estimated height until the smooth scroll passes over them. Correct the
    // landing once the scroll settles, otherwise a deep link can overshoot.
    const correct = () => {
      correctionTimer = 0;
      if (!targetId || performance.now() > deadline) {
        targetId = '';
        return;
      }
      const target = document.getElementById(targetId);
      if (!target) return;
      const margin = parseFloat(getComputedStyle(target).scrollMarginTop) || 0;
      if (Math.abs(target.getBoundingClientRect().top - margin) <= 8) {
        targetId = '';
        return;
      }
      target.scrollIntoView();
      // One correction is enough; don't fight a visitor who scrolls afterwards.
      targetId = '';
    };

    const scheduleCorrection = () => {
      if (!targetId) return;
      clearCorrection();
      correctionTimer = window.setTimeout(correct, 220);
    };

    const onScroll = () => {
      if (!targetId) return;
      scheduleCorrection();
    };

    const scrollIfReady = () => {
      if (!targetId) return true;
      const target = document.getElementById(targetId);
      if (!target) return false;
      // A target inside a closed <details> has no rendered box. Open the
      // containing disclosure before measuring, so shared #work-* links land
      // on the project instead of the top of the page.
      const disclosure = target.closest('details');
      if (disclosure && !disclosure.open) disclosure.open = true;
      // A far target is measured while the sections above it still use their
      // content-visibility estimate. Render them for one scroll so the first
      // smooth scroll lands accurately, not at the estimated bottom.
      const top = target.getBoundingClientRect().top;
      if (top > window.innerHeight * 1.5 || top < -window.innerHeight * 1.5) {
        document.documentElement.classList.add('hash-scroll');
        void document.body.offsetHeight;
        if (renderTimer) clearTimeout(renderTimer);
        renderTimer = window.setTimeout(() => {
          document.documentElement.classList.remove('hash-scroll');
          renderTimer = 0;
        }, 150);
      }
      target.scrollIntoView();
      deadline = performance.now() + 1500;
      scheduleCorrection();
      return true;
    };

    const sync = () => {
      clearCorrection();
      const hash = window.location.hash;
      if (!hash || hash.startsWith('#case-')) {
        targetId = '';
        stop();
        return;
      }
      try {
        targetId = decodeURIComponent(hash.slice(1));
      } catch {
        targetId = hash.slice(1);
      }
      if (scrollIfReady()) return;
      if (!observer) {
        observer = new MutationObserver(() => {
          if (scrollIfReady()) stop();
        });
        observer.observe(document.body, { childList: true, subtree: true });
      }
    };

    sync();
    window.addEventListener('hashchange', sync);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('hashchange', sync);
      window.removeEventListener('scroll', onScroll);
      clearCorrection();
      if (renderTimer) clearTimeout(renderTimer);
      document.documentElement.classList.remove('hash-scroll');
      stop();
    };
  }, []);
}

export function useBackToTop(threshold = 700) {
  const [show, setShow] = useState(false);
  useEffect(() => {
    let last = window.scrollY;
    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const y = window.scrollY;
        // Show only when past the threshold AND actually scrolling up,
        // so duplicate same-position events never surface the button.
        setShow(y > threshold && y < last);
        last = y;
      });
    };
    onScroll();
    document.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      document.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(raf);
    };
  }, [threshold]);
  return show;
}

type ImageStatus = 'loading' | 'ready' | 'error';

export function useImageStatus(src: string) {
  const [statuses, setStatuses] = useState<Record<string, ImageStatus>>({});
  const [attempts, setAttempts] = useState<Record<string, number>>({});
  const status: ImageStatus = src ? (statuses[src] ?? 'loading') : 'ready';
  const attempt = attempts[src] ?? 0;
  const url = attempt > 0 ? `${src}${src.includes('?') ? '&' : '?'}retry=${attempt}` : src;
  const setStatus = (next: ImageStatus) => {
    if (!src) return;
    setStatuses((prev) => ({ ...prev, [src]: next }));
  };

  return {
    status,
    url,
    onLoad: () => setStatus('ready'),
    onError: () => setStatus('error'),
    retry: () => {
      if (!src) return;
      setStatuses((prev) => ({ ...prev, [src]: 'loading' }));
      setAttempts((prev) => ({ ...prev, [src]: (prev[src] ?? 0) + 1 }));
    },
  };
}
