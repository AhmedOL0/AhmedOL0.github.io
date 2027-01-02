import { useEffect, useRef } from 'react';
import Section from './Section';
import { useLang } from '../i18n-data';
import type { JobT } from '../i18n-data';

function Timeline({ items }: { items: JobT[] }) {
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
      // Fill each node as the scroll line crosses it, so the rail reads the
      // same way without a pointer (hover stays as a desktop affordance).
      const jobs = Array.from(wrap.querySelectorAll<HTMLElement>('.job'));
      if (p <= 0 || p >= 1) {
        // The rail is fully above/below the scroll line. Skip descendant
        // geometry here: offscreen sections have skipped layout.
        jobs.forEach((job) => job.classList.toggle('is-reached', p >= 1));
        return;
      }
      const lineY = r.top + p * r.height;
      for (const job of jobs) {
        const dot = job.querySelector<HTMLElement>('.job-marker-dot');
        if (!dot) continue;
        const dotRect = dot.getBoundingClientRect();
        job.classList.toggle('is-reached', dotRect.top + dotRect.height / 2 <= lineY + 0.5);
      }
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    document.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    // Height changes without a window resize (language switch, late font,
    // expanded content) must re-measure too, or the fill goes stale.
    const ro = wrapRef.current ? new ResizeObserver(onScroll) : null;
    if (wrapRef.current && ro) ro.observe(wrapRef.current);
    return () => {
      document.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      ro?.disconnect();
      cancelAnimationFrame(raf);
    };
  }, []);
  return (
    <div className="timeline-wrap">
      <ol className="timeline" ref={wrapRef}>
        {items.map((j, i) => (
          <li className="job" key={`${j.org}-${j.when}`}>
            <div className="job-marker" aria-hidden="true">
              <span className="job-marker-dot" />
            </div>
            <div className="job-card">
              <div className="job-meta-row">
                <div className="when font-mono-d">{j.when}</div>
                {i === 0 && <span className="job-latest">{t.exp.latest}</span>}
              </div>
              <h3>{j.title}<span>, {j.org}</span></h3>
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
    <Section id="experience" title={t.exp.title} sub={t.exp.sub} variant="inline">
      <Timeline items={t.exp.jobs} />
    </Section>
  );
}

export function Education() {
  const { t } = useLang();
  return (
    <Section id="education" title={t.edu.title} sub={t.edu.sub} variant="stack">
      <div className="edu-ledger">
        {t.edu.entries.map((e) => (
          <article className="edu-row" key={e.title}>
            <div className="edu-row-year">
              <span className="edu-years font-mono-d">{e.years}</span>
            </div>
            <div className="edu-row-main">
              <div className="edu-row-title">
                <span className="edu-icon" aria-hidden="true">
                  <span className="edu-level">{e.level}</span>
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
