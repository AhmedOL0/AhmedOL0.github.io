import { useId, useState } from 'react';
import Section from './Section';
import { useLang } from '../i18n-data';

const CARDS = [
  {
    /* schema to screen, on one rail */
    spec: ['DB', 'API', 'UI'],
    accent: 'amber',
    proof: 'procure' as const,
  },
  {
    /* the procurement money path */
    spec: ['REQ', 'APR', 'BUD'],
    accent: 'gold',
    proof: 'procure' as const,
  },
  {
    /* the invariants the tests protect */
    spec: ['LOCK', '409', 'TEST'],
    accent: 'sage',
    proof: 'procure' as const,
  },
  {
    /* one source, two locales */
    spec: ['EN', 'FR', 'HREFLANG'],
    accent: 'rust',
    proof: 'stack' as const,
  },
  {
    /* private team product: Spring Boot order flow + Next.js storefront */
    spec: ['JAVA', 'NEXT', 'FLY'],
    accent: 'gold',
    proof: 'odemlab' as const,
    wide: true,
  },
];

export default function WhatIDo() {
  const { t } = useLang();
  return (
    <Section id="what-i-do" num="01" kicker={t.whatIDo.kicker} title={t.whatIDo.title} sub={t.whatIDo.sub} variant="left">
      <div className="cap-grid mt-6 sm:mt-8">
        {t.whatIDo.capabilities.map((cap, i) => (
          <CapabilityCard key={cap.title} cap={cap} card={CARDS[i]} num={i + 1} />
        ))}
      </div>
    </Section>
  );
}

function CapabilityCard({ cap, card, num }: { cap: { title: string; desc: string; details: string }; card: typeof CARDS[number]; num: number }) {
  const { t } = useLang();
  const [open, setOpen] = useState(false);
  const detailsId = useId();
  const proof = card.proof === 'procure'
    ? { href: '#work-procure', label: 'ProcureFlow' }
    : card.proof === 'odemlab'
      ? { href: '/work/odemlab/', label: 'OdemLab' }
      : { href: '#behind', label: t.whatIDo.proofStack };
  const wide = 'wide' in card && card.wide === true;
  return (
    <div className={`cap-card cap-card--${card.accent}${wide ? ' cap-card--wide' : ''}`}>
      <div className="cap-card-head">
        <div className="cap-icon" aria-hidden="true">
          <span className="cap-spec">
            {card.spec.map((line) => <span key={line}>{line}</span>)}
          </span>
        </div>
        <span className="cap-num" aria-hidden="true">{String(num).padStart(2, '0')}</span>
      </div>
      <div className="cap-card-body">
        <div className="cap-card-main">
          <h3 className="cap-title">{cap.title}</h3>
          <p className="cap-desc">{cap.desc}</p>
          {!wide && (
            <>
              <button className="cap-toggle" onClick={() => setOpen(!open)} aria-expanded={open} aria-controls={detailsId}>
                <span className="cap-toggle-text">{open ? t.whatIDo.showLess : t.whatIDo.showDetails}</span>
                <svg className={`cap-chevron${open ? ' open' : ''}`} aria-hidden="true" focusable="false" width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M3 4.5l3 3 3-3"/></svg>
              </button>
              <div id={detailsId} className={`cap-details-wrap${open ? ' open' : ''}`} role="region" aria-label={cap.title}>
                <p className="cap-details">{cap.details}</p>
              </div>
              <a className="cap-proof" href={proof.href}>
                {proof.label}<span aria-hidden="true">&rarr;</span>
              </a>
            </>
          )}
          {wide && (
            <div className="cap-note">
              <p className="cap-note-label">{t.whatIDo.odemlabAside.noteLabel}</p>
              <p className="cap-details cap-details--visible">{cap.details}</p>
            </div>
          )}
        </div>
        {wide && (
          <aside className="cap-aside" aria-label={t.whatIDo.odemlabAside.ariaLabel}>
            <p className="cap-aside-kicker">{t.whatIDo.odemlabAside.kicker}</p>
            <p className="cap-aside-title">{t.whatIDo.odemlabAside.title}</p>
            <dl className="cap-aside-facts">
              <div><dt>{t.whatIDo.odemlabAside.atLabel}</dt><dd>{t.whatIDo.odemlabAside.atValue}</dd></div>
              <div><dt>{t.whatIDo.odemlabAside.teamLabel}</dt><dd>{t.whatIDo.odemlabAside.teamValue}</dd></div>
              <div><dt>{t.whatIDo.odemlabAside.stackLabel}</dt><dd>{t.whatIDo.odemlabAside.stackValue}</dd></div>
            </dl>
            <a className="cap-aside-link" href={proof.href}>
              {t.whatIDo.odemlabAside.linkLabel}<span aria-hidden="true">&rarr;</span>
            </a>
          </aside>
        )}
      </div>
    </div>
  );
}
