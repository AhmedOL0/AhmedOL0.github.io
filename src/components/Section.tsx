import { useId, type ReactNode } from 'react';

export default function Section({
  id, title, sub, children,
}: {
  id: string; title: string; sub?: string; children: ReactNode;
}) {
  const headingId = useId();
  return (
    <section id={id} className="section-block" aria-labelledby={headingId}>
      <h2 id={headingId} className="font-serif-d text-[clamp(2.1rem,4vw,3rem)] font-medium leading-[1.1] max-w-[24ch]">{title}</h2>
      {sub && <p className="sub">{sub}</p>}
      <div>{children}</div>
    </section>
  );
}
