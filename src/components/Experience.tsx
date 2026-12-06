import { useEffect, useRef } from 'react';
import Section from './Section';
import { useLang } from '../i18n-data';
import type { JobT } from '../i18n-data';

export function Timeline({ items }: { items: JobT[] }) {
  const { t } = useLang();
  const wrapRef = useRef<HTMLOListElement | null>(null);
  const fillRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const wrap = wrapRef.current, fill = fillRef.current;
      if (!wrap || !fill) return;
      const r = wrap.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (window.innerHeight * 0.62 - r.top) / Math.max(r.height, 1)));
      fill.style.transform = `scaleY(${p.toFixed(3)})`;
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    document.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      document.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);
  return (
    <div className="timeline-wrap mt-9">
      <ol className="timeline" ref={wrapRef}>
        {items.map((j, i) => (
          <li className="job" key={j.title}>
            <div className="job-marker" aria-hidden="true">
              <span className="job-marker-dot" />
            </div>
            <div className="job-card">
              <div className="job-meta-row">
                <div className="when font-mono-d">{j.when}</div>
                {i === 0 && <span className="job-latest">{t.exp.latest}</span>}
              </div>
              <h3>{j.title} <span>· {j.org}</span></h3>
              {j.where && <div className="where">{j.where}</div>}
              {j.tags.length > 0 && (
                <div className="tags job-tags">
                  {j.tags.map((tag) => (
                    <span key={tag}>{tag}</span>
                  ))}
                </div>
              )}
              <ul>
                {j.points.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
            </div>
          </li>
        ))}
      </ol>
      <div className="timeline-fill" ref={fillRef} aria-hidden="true" />
    </div>
  );
}

export default function Experience() {
  const { t } = useLang();
  return (
    <Section id="experience" num="03" kicker={t.exp.kicker} title={t.exp.title} variant="right">
      <Timeline items={t.exp.jobs} />
    </Section>
  );
}

const EDU_LEVELS = ['BAC+5', 'BAC+2'] as const;

export function Education() {
  const { t } = useLang();
  const accents = ['amber', 'sage'] as const;
  return (
    <Section id="education" num="04" kicker={t.edu.kicker} title={t.edu.title} sub={t.edu.sub} variant="scale">
      <div className="edu-ledger mt-8">
        {t.edu.entries.map((e, i) => (
          <article className={`edu-row edu-row--${accents[i]}`} key={e.title}>
            <div className="edu-row-year">
              <span className="edu-row-index" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
              <span className="edu-years font-mono-d">{e.years}</span>
            </div>
            <div className="edu-row-main">
              <div className="edu-row-title">
                <span className="edu-icon" aria-hidden="true">
                  <span className="edu-level">{EDU_LEVELS[i]}</span>
                </span>
                <h3 className="font-serif-d">{e.title}</h3>
              </div>
              <p className="edu-desc">{e.desc}</p>
            </div>
            <p className="edu-school">{e.school}</p>
          </article>
        ))}
      </div>
    </Section>
  );
}
