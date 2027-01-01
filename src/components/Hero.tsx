import { useState } from 'react';
import SealMark from './SealMark';
import { useLang } from '../i18n-data';
import { mailtoHref } from '../lib/site';

export default function Hero() {
  const { t } = useLang();
  // Photo fade: the frame reserves exact space (no shift); the image fades
  // in over the static placeholder background once decoded.
  const [photoStatus, setPhotoStatus] = useState<'loading' | 'loaded' | 'error'>('loading');

  return (
    <section id="top" className="hero-block hero-block--top" aria-labelledby="hero-title">
      <div className="hero-inner">
        <div className="hero-content">
          <p className="hero-eyebrow">
            <span className="hero-eyebrow-dot" aria-hidden="true" />
            {t.hero.avail}
          </p>
          <h1 id="hero-title" tabIndex={-1} className="hero-title font-serif-d">{t.hero.title}</h1>
          <p className="hero-lede lede-full">{t.hero.lede}</p>
          <p className="hero-lede lede-short">{t.hero.ledeShort}</p>
          <div className="plate">
            <SealMark className="plate-mark" />
            <dl className="plate-rows">
              <div className="plate-row">
                <dt>{t.plate.roleLabel}</dt><dd>{t.plate.role}</dd>
              </div>
              <div className="plate-row">
                <dt>{t.plate.focusLabel}</dt><dd>{t.plate.focus}</dd>
              </div>
            </dl>
          </div>
          <div className="hero-actions">
            <a className="btn btn-gold" href="#work" data-magnetic>
              {t.hero.ctaWork}<span className="arr" aria-hidden="true">&rarr;</span>
            </a>
            <a className="hero-text-link" href="#contact">
              {t.hero.ctaContact}
            </a>
          </div>
          <div className="hero-contact">
            <a href={mailtoHref(t.contact.emailSubject)}>ahmedouarrali12@gmail.com</a>
          </div>
        </div>
        <figure className="hero-visual">
          <div className="hero-orbit">
            <div className={`hero-photo-lg${photoStatus === 'loaded' ? ' is-ready' : ''}${photoStatus === 'error' ? ' has-error' : ''}`}>
              {photoStatus === 'error' ? (
                <span className="hero-photo-fallback" role="img" aria-label={t.hero.alt}>AO</span>
              ) : (
                <picture>
                  <source type="image/webp" srcSet="/assets/photo-240.webp 240w, /assets/photo-480.webp 480w" sizes="(max-width: 640px) 42vw, (max-width: 959px) 240px, 300px" />
                  <img src="/assets/photo-480.jpg" srcSet="/assets/photo-240.jpg 240w, /assets/photo-480.jpg 480w" sizes="(max-width: 640px) 42vw, (max-width: 959px) 240px, 300px" alt={t.hero.alt} width="240" height="240" loading="eager" fetchPriority="high" decoding="async" onLoad={() => setPhotoStatus('loaded')} onError={() => setPhotoStatus('error')} />
                </picture>
              )}
            </div>
          </div>
        </figure>
      </div>
    </section>
  );
}
