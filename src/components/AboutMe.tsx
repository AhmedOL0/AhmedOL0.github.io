import Section from './Section';
import SealMark from './SealMark';
import { useLang } from '../i18n-data';

export default function AboutMe() {
  const { t } = useLang();
  return (
    <Section id="about" num="07" kicker={t.aboutMe.kicker} title={t.aboutMe.title} sub={t.aboutMe.sub} variant="left">
      <div className="about-layout mt-5 sm:mt-6">
        <div className="about-main">
          <div className="about-top">
            <SealMark className="about-seal" />
            <div className="about-identity">
              <h3 className="about-name">Ahmed Ouarrali</h3>
              <p className="about-role">{t.aboutMe.role}</p>
            </div>
          </div>
          <div className="about-current">
            <span className="about-current-dot" aria-hidden="true" />
            <span className="about-current-label">{t.aboutMe.currentlyLabel}</span>
            <p className="about-current-text">
              {t.aboutMe.currentlyBuilding} <a href="#work-procure">ProcureFlow</a>
              <span aria-hidden="true"> · </span>{t.aboutMe.currentlyOpen}
            </p>
          </div>
          <p className="about-body text-[.92rem] sm:text-[1rem] leading-relaxed" style={{ color: 'var(--muted)' }}>
            {t.aboutMe.body}
          </p>
          <div className="about-interests">
            {t.aboutMe.interests.map((interest) => (
              <span key={interest} className="interest-chip">{interest}</span>
            ))}
          </div>
          <div className="about-notes">
            <h3 className="about-langs-title">{t.aboutMe.notesTitle}</h3>
            <ol>
              {t.aboutMe.notes.map((note) => (
                <li key={note.title}>
                  <div className="about-note-meta">
                    <time className="about-note-date" dateTime={note.date}>{note.date}</time>
                    <h4 className="about-note-title">{note.title}</h4>
                  </div>
                  <p className="about-note-body">{note.body}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
        <div className="about-langs">
          <h3 className="about-langs-title">{t.aboutMe.langsTitle}</h3>
          <div className="langs flex flex-col gap-3">
            {t.aboutMe.langs.map((l) => (
              <span key={l.l} className="lang-chip">
                <span className="lang-dot" aria-hidden="true" />
                <b>{l.l}</b>
                <span className="lang-lvl">{l.lvl}</span>
              </span>
            ))}
          </div>
        </div>
      </div>
    </Section>
  );
}
