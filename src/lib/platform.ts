export type PaletteShortcut = { label: string; aria: string };

type NavigatorWithUserAgentData = Navigator & {
  userAgentData?: { platform?: string };
};

// Apple devices use Command-K; Windows and Linux use Control-K. userAgentData
// is the modern signal, navigator.platform and the UA string are fallbacks for
// engines that do not expose it.
export function isApplePlatform(): boolean {
  if (typeof navigator === 'undefined') return false;
  const uaData = (navigator as NavigatorWithUserAgentData).userAgentData;
  const platform = `${uaData?.platform ?? ''} ${navigator.platform ?? ''} ${navigator.userAgent ?? ''}`;
  return /mac|iphone|ipad|ipod|ios/i.test(platform);
}

export function paletteShortcut(): PaletteShortcut {
  return isApplePlatform()
    ? { label: '⌘K', aria: 'Meta+K' }
    : { label: 'Ctrl K', aria: 'Control+K' };
}
