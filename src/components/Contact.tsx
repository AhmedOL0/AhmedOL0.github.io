import { useState, useCallback, useRef, useEffect, type FormEvent } from 'react';
import Section from './Section';
import { useLang } from '../i18n-data';
import { mailtoHref } from '../lib/site';

function Spinner() {
  return (
    <svg className="send-spinner" viewBox="0 0 20 20" aria-hidden="true" focusable="false" style={{ width: 16, height: 16, marginRight: 8, animation: 'spin .8s linear infinite' }}>
      <circle cx="10" cy="10" r="8" fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="32 18" strokeLinecap="round" />
    </svg>
  );
}

export default function Contact() {
  const { t } = useLang();
  const [status, setStatus] = useState<'idle' | 'sending' | 'ok' | 'error' | 'mailto'>('idle');
  const [errors, setErrors] = useState<Record<'name' | 'email' | 'message', string>>({ name: '', email: '', message: '' });
  const [project, setProject] = useState(() => {
    try { return sessionStorage.getItem('ao-contact-project') ?? ''; } catch { return ''; }
  });
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const messageRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
  }, []);

  useEffect(() => {
    // "Talk about this project" hands the title over once, via sessionStorage for
    // a late mount and a custom event for an already-mounted contact section.
    try { sessionStorage.removeItem('ao-contact-project'); } catch { /* ignore */ }
    const onProject = (event: Event) => {
      const title = (event as CustomEvent<string>).detail;
      if (title) setProject(title);
    };
    window.addEventListener('ao:contact-project', onProject);
    return () => window.removeEventListener('ao:contact-project', onProject);
  }, []);

  useEffect(() => {
    if (!project) return;
    const message = messageRef.current;
    if (message && !message.value) {
      message.value = t.contact.projectIntro.replace('{project}', project);
    }
  }, [project, t.contact.projectIntro]);

  const resetStatus = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setStatus('idle'), 5000);
  }, []);

  const retry = useCallback(() => setStatus('idle'), []);

  const clearError = useCallback((field: 'name' | 'email' | 'message') => {
    setErrors((prev) => (prev[field] ? { ...prev, [field]: '' } : prev));
  }, []);

  const [copied, setCopied] = useState<'email' | null>(null);

  const copy = useCallback((text: string, which: 'email') => {
    if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    copyTimerRef.current = setTimeout(() => setCopied(null), 2000);
    setCopied(which);
    const attempt = async () => {
      try {
        if (navigator.clipboard?.writeText) {
          await navigator.clipboard.writeText(text);
        } else {
          throw new Error('clipboard unavailable');
        }
      } catch {
        // Fallback for non-secure contexts: hidden textarea + execCommand.
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'absolute';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand('copy'); } catch { /* best effort */ }
        ta.remove();
      }
    };
    void attempt();
  }, []);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    // Inline per-field errors (browser-localized messages, no i18n keys needed).
    // The form carries noValidate so these replace the native bubbles.
    const next = { name: '', email: '', message: '' } as Record<'name' | 'email' | 'message', string>;
    (['name', 'email', 'message'] as const).forEach((key) => {
      const field = form.elements.namedItem(key) as HTMLInputElement | HTMLTextAreaElement | null;
      if (field && !field.validity.valid) {
        next[key] = field.validity.typeMismatch ? t.contact.errors.email : t.contact.errors.required;
      }
    });
    if (next.name || next.email || next.message) {
      setErrors(next);
      const firstBad = (['name', 'email', 'message'] as const).find((k) => next[k]);
      document.getElementById(`contact-${firstBad}`)?.focus();
      return;
    }
    setErrors({ name: '', email: '', message: '' });
    // A success/error notice may still have its 5 s reset pending; don't let it
    // flip the form back to idle while this new request is in flight.
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setStatus('sending');
    const formData = new FormData(form);
    const accessKey = import.meta.env.VITE_WEB3FORMS_KEY as string | undefined;
    if (!accessKey) {
      // No form backend configured (local/preview builds): hand the message to the
      // visitor's mail client instead of failing, so the form still reaches me.
      const name = String(formData.get('name') ?? '');
      const email = String(formData.get('email') ?? '');
      const message = String(formData.get('message') ?? '');
      const subjectText = project
        ? t.contact.projectSubject.replace('{project}', project)
        : `Portfolio contact - ${name}`;
      const subject = encodeURIComponent(subjectText);
      const body = encodeURIComponent(`${message}\n\n- ${name}${email ? ` <${email}>` : ''}`);
      setStatus('mailto');
      form.reset();
      setProject('');
      resetStatus();
      window.location.href = `mailto:ahmedouarrali12@gmail.com?subject=${subject}&body=${body}`;
      return;
    }
    formData.append('access_key', accessKey);
    formData.append('subject', project
      ? t.contact.projectSubject.replace('{project}', project)
      : 'New message from portfolio');
    formData.append('from_name', 'Portfolio Contact');

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);
    try {
      const res = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        body: formData,
        signal: controller.signal,
      });
      const data = await res.json();
      if (data.success) {
        setStatus('ok');
        form.reset();
        setProject('');
        resetStatus();
      } else {
        setStatus('error');
        resetStatus();
      }
    } catch {
      setStatus('error');
      resetStatus();
    } finally {
      clearTimeout(timeout);
    }
  };

  const sending = status === 'sending';
  const directMailto = mailtoHref(t.contact.emailSubject);

  return (
    <Section
      id="contact"
      title={t.contact.title}
      variant="statement"
      sub={
        <>
          {t.contact.sub}<strong style={{ color: 'var(--ink)' }}>{t.contact.subEm}</strong>{t.contact.subEnd}
        </>
      }
    >
      <div className="contact-brief">
        <div className="contact-brief-head">
          <span className="contact-brief-dot" aria-hidden="true" />
          <span>{t.contact.briefStatus}</span>
        </div>
        <dl className="contact-brief-rows">
          <div><dt>{t.contact.briefPeriodLabel}</dt><dd>{t.contact.briefPeriod}</dd></div>
          <div><dt>{t.contact.briefRolesLabel}</dt><dd>{t.contact.briefRoles}</dd></div>
          <div><dt>{t.contact.briefLocationLabel}</dt><dd>{t.contact.briefLocation}</dd></div>
          <div><dt>{t.contact.briefReplyLabel}</dt><dd>{t.contact.respondTime}</dd></div>
        </dl>
      </div>
      <div className="contact-box mt-6 sm:mt-8">
        <form onSubmit={handleSubmit} aria-busy={sending} noValidate>
          <input type="text" name="botcheck" className="hidden" tabIndex={-1} autoComplete="off" aria-hidden="true" aria-label="Leave this field empty" />
          <label className="field" htmlFor="contact-name">
            <input id="contact-name" name="name" type="text" placeholder=" " required disabled={sending} autoComplete="name" enterKeyHint="next" aria-required="true" aria-invalid={!!errors.name} aria-describedby={errors.name ? 'contact-name-err' : undefined} onInput={() => clearError('name')} />
            <span>{t.contact.name}</span>
          </label>
          {errors.name && <p className="field-error" id="contact-name-err" role="alert">{errors.name}</p>}
          <label className="field" htmlFor="contact-email">
            <input id="contact-email" name="email" type="email" placeholder=" " required disabled={sending} autoComplete="email" inputMode="email" enterKeyHint="next" aria-required="true" aria-invalid={!!errors.email} aria-describedby={errors.email ? 'contact-email-err' : undefined} onInput={() => clearError('email')} />
            <span>{t.contact.email}</span>
          </label>
          {errors.email && <p className="field-error" id="contact-email-err" role="alert">{errors.email}</p>}
          <label className="field" htmlFor="contact-message">
            <textarea ref={messageRef} id="contact-message" name="message" rows={5} maxLength={2000} placeholder=" " required disabled={sending} enterKeyHint="send" aria-required="true" aria-invalid={!!errors.message} aria-describedby={errors.message ? 'contact-message-err' : undefined} onInput={() => clearError('message')} />
            <span>{t.contact.msg}</span>
          </label>
          {errors.message && <p className="field-error" id="contact-message-err" role="alert">{errors.message}</p>}
          <div style={{ marginTop: 22 }}>
            <p className="form-hint">{t.contact.respondTime}</p>
            <button
              className="btn btn-gold"
              data-magnetic
              type="submit"
              disabled={sending}
              style={{ opacity: sending ? 0.7 : 1, transition: 'opacity .2s' }}
            >
              {sending && <Spinner />}
              {sending ? t.contact.sending : t.contact.send}
            </button>
          </div>
          {status === 'ok' && (
            <div className="form-success-box" role="status" aria-live="polite">
              <svg viewBox="0 0 52 52" style={{ width: 48, height: 48 }}>
                <circle cx="26" cy="26" r="24" fill="none" stroke="var(--sage)" strokeWidth="2.5"
                  style={{ strokeDasharray: 151, strokeDashoffset: 151, animation: 'check-circle .5s ease .1s forwards' }} />
                <path d="M15 27l7 7 15-15" fill="none" stroke="var(--sage)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
                  style={{ strokeDasharray: 40, strokeDashoffset: 40, animation: 'check-mark .3s ease .45s forwards' }} />
              </svg>
              <p className="form-success-text">{t.contact.success}</p>
              <p className="form-success-sub">{t.contact.respondTime}</p>
            </div>
          )}
          {status === 'mailto' && (
            <div className="form-success-box" role="status" aria-live="polite">
              <svg viewBox="0 0 52 52" style={{ width: 44, height: 44 }}>
                <circle cx="26" cy="26" r="24" fill="none" stroke="var(--sage)" strokeWidth="2.5"
                  style={{ strokeDasharray: 151, strokeDashoffset: 151, animation: 'check-circle .5s ease .1s forwards' }} />
                <path d="M15 27l7 7 15-15" fill="none" stroke="var(--sage)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
                  style={{ strokeDasharray: 40, strokeDashoffset: 40, animation: 'check-mark .3s ease .45s forwards' }} />
              </svg>
              <p className="form-success-text">{t.contact.mailto}</p>
              <p className="form-success-sub"><a href={directMailto}>ahmedouarrali12@gmail.com</a></p>
            </div>
          )}
          {status === 'error' && (
            <div className="form-error-box" role="alert" aria-live="assertive">
              <svg viewBox="0 0 52 52" style={{ width: 44, height: 44 }}>
                <circle cx="26" cy="26" r="24" fill="none" stroke="var(--danger)" strokeWidth="2.5"
                  style={{ strokeDasharray: 151, strokeDashoffset: 151, animation: 'check-circle .5s ease .1s forwards' }} />
                <path d="M18 18l16 16M34 18l-16 16" fill="none" stroke="var(--danger)" strokeWidth="2.5" strokeLinecap="round"
                  style={{ strokeDasharray: 40, strokeDashoffset: 40, animation: 'check-mark .3s ease .45s forwards' }} />
              </svg>
              <p className="form-error-text">{t.contact.error}</p>
              <p className="form-error-sub"><a href={directMailto}>ahmedouarrali12@gmail.com</a></p>
              <button type="button" onClick={retry}
                className="btn btn-ghost btn-sm" style={{ marginTop: 12 }}>
                {t.contact.retry ?? 'Try again'}
              </button>
            </div>
          )}
        </form>
        <div className="direct text-[.95rem]">
          <div className="direct-item direct-item--mail">
            <span className="direct-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg></span>
            <span className="direct-text"><strong>{t.contact.direct}</strong><a className="direct-link" href={directMailto}>ahmedouarrali12@gmail.com</a></span>
            <button type="button" className={`copy-btn${copied === 'email' ? ' is-confirmed' : ''}`} onClick={() => copy('ahmedouarrali12@gmail.com', 'email')} aria-label={t.contact.copyEmail}>{copied === 'email' ? t.contact.copied : t.contact.copy}</button>
          </div>
          <span className="sr-only" aria-live="polite">{copied ? t.contact.copied : ''}</span>
          <a href="https://www.linkedin.com/in/ahmed-ouarrali" target="_blank" rel="noopener noreferrer" className="direct-item">
            <span className="direct-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/></svg></span>
            <span className="direct-text"><strong>{t.contact.linkedin}</strong><span className="direct-link">linkedin.com/in/ahmed-ouarrali</span></span>
          </a>
          <a href="https://github.com/AhmedOL0" target="_blank" rel="noopener noreferrer" className="direct-item">
            <span className="direct-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4"/><path d="M9 18c-4.51 2-5-2-7-2"/></svg></span>
            <span className="direct-text"><strong>{t.contact.github}</strong><span className="direct-link">github.com/AhmedOL0</span></span>
          </a>
          <div className="direct-location">
            <span className="direct-loc-dot" aria-hidden="true" />
            <span>{t.contact.loc}</span>
          </div>
        </div>
      </div>
      <p className="contact-privacy">{t.contact.privacy}</p>
    </Section>
  );
}
