import { onCLS, onFCP, onINP, onLCP, onTTFB } from 'web-vitals';

declare global {
  interface Window {
    goatcounter?: {
      count: (vars: {
        path: string;
        event: boolean;
        title?: string;
        referrer?: string;
        screen?: string;
      }) => void;
    };
  }
}

function sendEvent(path: string) {
  if (!window.goatcounter) return;
  window.goatcounter.count({ path, event: true });
}

function sendVitals() {
  onCLS(() => sendEvent('/perf/cls'));
  onFCP(() => sendEvent('/perf/fcp'));
  onLCP(() => sendEvent('/perf/lcp'));
  onINP(() => sendEvent('/perf/inp'));
  onTTFB(() => sendEvent('/perf/ttfb'));
}

function sendErrors() {
  window.addEventListener('error', () => sendEvent('/error/js'));
  window.addEventListener('unhandledrejection', () => sendEvent('/error/promise'));
}

function loadGoatCounter() {
  // Deferred until after first paint (called from an idle callback in main.tsx):
  // the counter script no longer sits on the critical path or needs a preconnect.
  if (document.querySelector('script[data-goatcounter]')) return;
  const s = document.createElement('script');
  s.async = true;
  s.setAttribute('data-goatcounter', 'https://ahmedouarrali.goatcounter.com/count');
  s.src = 'https://gc.zgo.at/count.js';
  document.head.appendChild(s);
}

export function initAnalytics() {
  if (location.hostname === 'localhost' || location.hostname === '127.0.0.1') return;
  sendVitals();
  sendErrors();
  loadGoatCounter();
}
