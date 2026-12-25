import { useId, useState } from 'react';
import Section from './Section';
import { useLang, type CapabilityId } from '../i18n-data';

// Visual configuration keyed by capability ID, never by array position:
// reordering or adding a translated capability can't attach the wrong spec.
const CARDS: Record<CapabilityId, {
  spec: string[];
  accent: string;
  proof: 'procure' | 'stack' | 'odemlab';
  wide?: boolean;
}> = {
  'backend-ui': {
    /* schema to screen, on one rail */
    spec: ['DB', 'API', 'UI'],
    accent: 'amber',
    proof: 'procure',
  },
  workflows: {
    /* the procurement money path */
    spec: ['REQ', 'APR', 'BUD'],
    accent: 'gold',
    proof: 'procure',
  },
  testing: {
    /* the invariants the tests protect */
    spec: ['LOCK', '409', 'TEST'],
    accent: 'sage',
    proof: 'procure',
  },
  localization: {
    /* one source, two locales */
    spec: ['EN', 'FR', 'HREFLANG'],
    accent: 'rust',
    proof: 'stack',
  },
  odemlab: {
    /* private team product: Spring Boot order flow + Next.js storefront */
    spec: ['JAVA', 'NEXT', 'FLY'],
    accent: 'gold',
    proof: 'odemlab',
    wide: true,
  },
};

export default function WhatIDo() {
  const { t } = useLang();
  return (
    <Section id="what-i-do" title={t.whatIDo.title} sub={t.whatIDo.sub} variant="lead">
      <div className="cap-grid">
        {t.whatIDo.capabilities.map((cap) => (
          <CapabilityCard key={cap.id} cap={cap} card={CARDS[cap.id]} />
        ))}
      </div>
    </Section>
  );
}

function CapabilityCard({ cap, card }: { cap: { id: CapabilityId; title: string; desc: string; details: string }; card: (typeof CARDS)[CapabilityId] }) {
  const { t } = useLang();
  const [open, setOpen] = useState(false);
  const detailsId = useId();
  const titleId = useId();
  const proof = card.proof === 'procure'
    ? { href: '#work-procure', label: 'ProcureFlow' }
    : card.proof === 'odemlab'
      ? { href: '/work/odemlab/', label: 'OdemLab' }
      : { href: '#behind', label: t.whatIDo.proofStack };
  const wide = 'wide' in card && card.wide === true;
  return (
    <article className={`cap-card cap-card--${card.accent}${wide ? ' cap-card--wide' : ''}`} aria-labelledby={titleId}>
      <div className="cap-card-head">
        <div className="cap-icon" aria-hidden="true">
          <span className="cap-spec">
            {card.spec.map((line) => (
              <span key={line} className="cap-spec-item">
                <span className="cap-spec-mark" />
                <span className="cap-spec-label">{line}</span>
              </span>
            ))}
          </span>
        </div>
      </div>
      <div className="cap-card-body">
        <div className="cap-card-main">
          <h3 id={titleId} className="cap-title font-serif-d">{cap.title}</h3>
          <p className="cap-desc">{cap.desc}</p>
          {!wide && (
            <>
              {/* Proof and details share one action line after the description;
                  opening the disclosure keeps both controls in place. */}
              <div className="cap-actions">
                <a className="cap-proof" href={proof.href}>
                  {proof.label}
                </a>
                <button type="button" className="cap-toggle" onClick={() => setOpen(!open)} aria-expanded={open} aria-controls={detailsId}>
                  <span className="cap-toggle-text">{open ? t.whatIDo.showLess : t.whatIDo.showDetails}</span>
                  <svg className={`cap-chevron${open ? ' open' : ''}`} aria-hidden="true" focusable="false" width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M3 4.5l3 3 3-3"/></svg>
                </button>
              </div>
              {/* inert while collapsed: the animated 0fr row is still in the
                  accessibility tree and tab order otherwise */}
              <div id={detailsId} className={`cap-details-wrap${open ? ' open' : ''}`} role="region" aria-label={cap.title} inert={!open}>
                <p className="cap-details">{cap.details}</p>
              </div>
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
              {t.whatIDo.odemlabAside.linkLabel}
            </a>
          </aside>
        )}
      </div>
    </article>
  );
}
