import Section from './Section';
import { useLang } from '../i18n-data';
import techIcons from '../lib/techIcons';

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
