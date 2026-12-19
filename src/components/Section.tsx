import type { ReactNode } from 'react';

export default function Section({
  id, title, sub, children,
}: {
  id: string; title: string; sub?: string; children: ReactNode;
}) {
  return (
    <section id={id} className="section-block">
      <div className="sec-rule" aria-hidden="true" />
      <h2 className="font-serif-d text-[clamp(2.25rem,4.6vw,3.3rem)] font-medium leading-[1.08] tracking-[-0.015em] max-w-[24ch]">{title}</h2>
      {sub && <p className="sub">{sub}</p>}
      <div>{children}</div>
    </section>
  );
}
