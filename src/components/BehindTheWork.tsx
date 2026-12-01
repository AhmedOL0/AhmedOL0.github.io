import Section from './Section';
import { useLang } from '../i18n-data';
import techIcons from '../lib/techIcons';

const CAT_ICONS: Record<string, React.ReactNode> = {
  'Frontend': <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8"/><path d="M12 17v4"/></svg>,
  'Backend': <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="2" width="20" height="8" rx="2"/><rect x="2" y="14" width="20" height="8" rx="2"/><path d="M6 6h.01"/><path d="M6 18h.01"/></svg>,
  'Data': <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/></svg>,
  'Cloud & DevOps': <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z"/></svg>,
  'Quality': <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/><path d="M9 15l2 2 4-4"/></svg>,
  'Qualité': <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/><path d="M9 15l2 2 4-4"/></svg>,
  'Delivery': <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z"/></svg>,
  'Livraison': <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z"/></svg>,
  'Testing': <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/><path d="M9 15l2 2 4-4"/></svg>,
  'AI/ML': <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2a4 4 0 0 0-4 4v2H6a2 2 0 0 0-2 2v2c0 1.1.9 2 2 2h2v2a4 4 0 0 0 8 0v-2h2a2 2 0 0 0 2-2v-2a2 2 0 0 0-2-2h-2V6a4 4 0 0 0-4-4z"/></svg>,
  'Données': <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/></svg>,
  'IA/ML': <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2a4 4 0 0 0-4 4v2H6a2 2 0 0 0-2 2v2c0 1.1.9 2 2 2h2v2a4 4 0 0 0 8 0v-2h2a2 2 0 0 0 2-2v-2a2 2 0 0 0-2-2h-2V6a4 4 0 0 0-4-4z"/></svg>,
};

const TECH_ALIASES: Record<string, string> = {
  'java 21': 'java', 'google cloud run': 'googlecloud', 'gemini ai': 'gemini',
  'firebase firestore': 'firebase', 'node.js': 'nodejs', 'react native': 'reactnative',
  'spring boot': 'springboot', 'tailwind css': 'tailwindcss', 'github actions': 'githubactions',
  'junit 5': 'junit5', 'testcontainers': 'testcontainers', 'axe-core': 'axecore', 'camembert': 'camembert',
  'c++': 'cpp',
};
function techKey(name: string): string {
  const lower = name.toLowerCase();
  return TECH_ALIASES[lower] || lower.replace(/[\s.]/g, '');
}

function TechIcon({ name }: { name: string }) {
  const d = techIcons[techKey(name)];
  if (!d) return <span className="tech-item-dot" aria-hidden="true" />;
  return <svg className="tech-item-icon" viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d={d}/></svg>;
}

const CAT_ACCENTS = ['amber', 'sage', 'gold', 'rust', 'sage', 'amber'];

export default function BehindTheWork() {
  const { t } = useLang();
  return (
    <Section id="behind" num="05" kicker={t.behind.kicker} title={t.behind.title} sub={t.behind.sub} variant="left">
      <div className="stack-map mt-6 sm:mt-8">
        <div className="stack-map-head" aria-hidden="true">
          <span>{t.behind.layerLabel}</span>
          <span>{t.behind.stackLabel}</span>
          <span>{t.behind.usedInLabel}</span>
        </div>
        {t.behind.categories.map((cat, i) => (
          <div className={`stack-layer stack-layer--${CAT_ACCENTS[i] || 'gold'}`} key={cat.name}>
            <div className="stack-layer-id">
              <span className="stack-index">{String(i + 1).padStart(2, '0')}</span>
              <span className="stack-icon">{CAT_ICONS[cat.name] || null}</span>
              <h3 className="stack-name">{cat.name}</h3>
              <span className="stack-count" aria-hidden="true">{String(cat.items.length).padStart(2, '0')}</span>
            </div>
            <div className="tech-items stack-items">
              {cat.items.map((item) => (
                <span key={item} className="tech-item"><TechIcon name={item}/>{item}</span>
              ))}
            </div>
            <div className="stack-used">
              <span className="stack-used-label">{t.behind.usedInLabel}</span>
              {cat.usedIn.map((project) => (
                <a key={project.href} href={project.href}>{project.label}</a>
              ))}
            </div>
          </div>
        ))}
      </div>
    </Section>
  );
}
