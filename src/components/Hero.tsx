import { useState } from 'react';
import SealMark from './SealMark';
import { useLang } from '../i18n-data';

export default function Hero() {
  const { t } = useLang();
  // Photo fade: the frame reserves exact space (no shift); the image dissolves
  // in over a shimmer placeholder once decoded.
  const [photoReady, setPhotoReady] = useState(false);
  const [photoError, setPhotoError] = useState(false);

  return (
    <section id="top" className="hero-block hero-block--top">
      <div className="hero-inner">
        <div className="hero-content">
          <div className="hero-eyebrow">
            <span className="hero-eyebrow-dot" aria-hidden="true" />
            {t.hero.avail}
          </div>
          <h1 className="hero-title font-serif-d">
            {t.hero.titleA}
            <em className="hero-title-em">{t.hero.titleEm}</em>
            {t.hero.titleB}
          </h1>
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
              {t.hero.ctaWork}<span className="arr">&rarr;</span>
            </a>
            <a className="btn btn-ghost" href="#contact" data-magnetic>
              {t.hero.ctaContact}
            </a>
          </div>
          <div className="hero-contact">
            <a href="mailto:ahmedouarrali12@gmail.com">ahmedouarrali12@gmail.com</a>
          </div>
        </div>
        <div className="hero-visual">
          <div className="hero-orbit">
            <div className={`hero-photo-lg${photoReady ? ' is-ready' : ''}${photoError ? ' has-error' : ''}`}>
              {photoError ? (
                <span className="hero-photo-fallback" role="img" aria-label="Ahmed Ouarrali">AO</span>
              ) : (
                <picture>
                  <source type="image/webp" srcSet="/assets/photo-240.webp 240w, /assets/photo-480.webp 480w" sizes="(max-width: 959px) 40vw, 300px" />
                  <img src="/assets/photo-480.jpg" srcSet="/assets/photo-240.jpg 240w, /assets/photo-480.jpg 480w" sizes="(max-width: 959px) 40vw, 300px" alt="Ahmed Ouarrali" width="240" height="240" loading="eager" fetchPriority="high" decoding="async" onLoad={() => setPhotoReady(true)} onError={() => { setPhotoReady(true); setPhotoError(true); }} />
                </picture>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
