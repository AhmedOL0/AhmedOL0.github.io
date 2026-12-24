import { useId, type ReactNode } from 'react';

type SectionVariant = 'lead' | 'split' | 'inline' | 'aside' | 'stack' | 'statement';

export default function Section({
  id, title, sub, variant = 'stack', children,
}: {
  id: string; title: string; sub?: ReactNode; variant?: SectionVariant; children: ReactNode;
}) {
  const headingId = useId();
  return (
    <section id={id} className="section-block" aria-labelledby={headingId}>
      <div className={`section-head section-head--${variant}`}>
        <h2 id={headingId} className="font-serif-d text-[clamp(2.1rem,4vw,3rem)] font-medium leading-[1.1] max-w-[24ch]">{title}</h2>
        {sub && <p className="sub">{sub}</p>}
      </div>
      <div>{children}</div>
    </section>
  );
}
