import SealMark from './SealMark';
import { useLang } from '../i18n-data';
import { SITE_EMAIL, SITE_GITHUB_LABEL, SITE_HOST, SITE_LINKEDIN_LABEL } from '../lib/site';

// Print-only dossier masthead. Hidden on screen; the print stylesheet shows it
// above the cover and hides the floating header and footer it replaces.
export default function PrintMasthead() {
  const { t } = useLang();
  return (
    <header className="print-masthead">
      <div className="print-masthead-id">
        <SealMark className="print-masthead-seal" />
        <div>
          <p className="print-masthead-kicker">{t.print.label}</p>
          <p className="print-masthead-name">{t.print.name}</p>
          <p className="print-masthead-role">{t.aboutMe.role}</p>
          <p className="print-masthead-avail">{t.hero.avail}</p>
        </div>
      </div>
      <dl className="print-masthead-contact">
        <div><dt>{t.dock.email}</dt><dd>{SITE_EMAIL}</dd></div>
        <div><dt>{t.dock.github}</dt><dd>{SITE_GITHUB_LABEL}</dd></div>
        <div><dt>{t.dock.linkedin}</dt><dd>{SITE_LINKEDIN_LABEL}</dd></div>
        <div><dt>{t.contact.briefLocationLabel}</dt><dd>{t.contact.loc}</dd></div>
        <div><dt>{t.print.siteLabel}</dt><dd>{SITE_HOST}</dd></div>
      </dl>
    </header>
  );
}
