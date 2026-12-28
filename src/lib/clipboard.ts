// Clipboard write with a fallback for non-secure contexts: hidden textarea +
// execCommand. The optional container keeps the fallback inside an open modal
// dialog, whose outside content is inert.
export async function copyText(text: string, container: HTMLElement | null = null): Promise<void> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return;
    }
    throw new Error('clipboard unavailable');
  } catch {
    const host = container ?? document.body;
    const active = document.activeElement as HTMLElement | null;
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'absolute';
    ta.style.opacity = '0';
    host.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); } catch { /* best effort */ }
    ta.remove();
    active?.focus({ preventScroll: true });
  }
}
