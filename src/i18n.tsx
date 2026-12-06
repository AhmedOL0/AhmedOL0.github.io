import { useEffect, useState, type ReactNode } from 'react';

import { DICTS, LangCtxObject, type Lang } from './i18n-data';

function isFrenchPath() {
  if (typeof window === 'undefined') return false;
  return window.location.pathname === '/fr' || window.location.pathname.startsWith('/fr/');
}

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(() => {
    if (isFrenchPath()) return 'fr';
    try {
      const s = localStorage.getItem('ao-lang');
      if (s === 'fr' || s === 'en') return s;
      const nav = (navigator.language || 'en').toLowerCase();
      if (nav.startsWith('fr')) return 'fr';
    } catch { /* ignore */ }
    return 'en';
  });

  useEffect(() => {
    document.documentElement.setAttribute('lang', lang);
    document.documentElement.setAttribute('dir', DICTS[lang].dir);
    try {
      localStorage.setItem('ao-lang', lang);
    } catch { /* ignore */ }

    // A client-side switch uses replaceState, so keep the canonical and social
    // URLs aligned with the address bar. The static /fr/ document already has
    // the right tags on a direct load.
    const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (canonical) {
      const url = new URL(window.location.pathname, canonical.href || window.location.origin).href;
      canonical.href = url;
      document.querySelectorAll<HTMLMetaElement>('meta[property="og:url"]').forEach((meta) => {
        meta.content = url;
      });
    }
    document.querySelectorAll<HTMLMetaElement>('meta[property="og:locale"]').forEach((meta) => {
      meta.content = lang === 'fr' ? 'fr_FR' : 'en_US';
    });
    document.querySelectorAll<HTMLMetaElement>('meta[property="og:locale:alternate"]').forEach((meta) => {
      meta.content = lang === 'fr' ? 'en_US' : 'fr_FR';
    });
  }, [lang]);

  const setLang = (next: Lang) => {
    setLangState(next);
    if (typeof window === 'undefined') return;
    const path = window.location.pathname;
    const onFrenchPath = path === '/fr' || path.startsWith('/fr/');
    let nextPath = path;
    if (next === 'fr' && !onFrenchPath) nextPath = path === '/' ? '/fr/' : `/fr${path}`;
    else if (next === 'en' && onFrenchPath) nextPath = path.replace(/^\/fr/, '') || '/';
    if (nextPath !== path) {
      window.history.replaceState(null, '', `${nextPath}${window.location.search}${window.location.hash}`);
    }
  };

  return <LangCtxObject.Provider value={{ lang, setLang, t: DICTS[lang] }}>{children}</LangCtxObject.Provider>;
}
