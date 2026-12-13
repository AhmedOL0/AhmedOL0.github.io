import { useEffect, useState, type ReactNode } from 'react';

import { DICTS, LangCtxObject, type Lang } from './i18n-data';

function isFrenchPath() {
  if (typeof window === 'undefined') return false;
  return window.location.pathname === '/fr' || window.location.pathname.startsWith('/fr/');
}

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(() => (isFrenchPath() ? 'fr' : 'en'));

  useEffect(() => {
    const dict = DICTS[lang];
    document.documentElement.setAttribute('lang', lang);
    document.documentElement.setAttribute('dir', dict.dir);
    document.title = dict.meta.title;
    try {
      localStorage.setItem('ao-lang', lang);
    } catch { /* ignore */ }

    // A client-side switch uses replaceState, so keep the canonical and social
    // metadata aligned with the address bar. The static /fr/ document already
    // has the right tags on a direct load.
    const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (canonical) {
      const url = new URL(window.location.pathname, canonical.href || window.location.origin).href;
      canonical.href = url;
      document.querySelectorAll<HTMLMetaElement>('meta[property="og:url"]').forEach((meta) => {
        meta.content = url;
      });
    }
    const setMeta = (selector: string, content: string) => {
      document.querySelectorAll<HTMLMetaElement>(selector).forEach((meta) => {
        meta.content = content;
      });
    };
    setMeta('meta[name="description"]', dict.meta.description);
    setMeta('meta[property="og:title"]', dict.meta.ogTitle);
    setMeta('meta[property="og:description"]', dict.meta.ogDescription);
    setMeta('meta[name="twitter:title"]', dict.meta.ogTitle);
    setMeta('meta[name="twitter:description"]', dict.meta.ogDescription);
    setMeta('meta[property="og:image:alt"]', dict.meta.imageAlt);
    setMeta('meta[name="twitter:image:alt"]', dict.meta.imageAlt);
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
