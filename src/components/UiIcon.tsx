// Shared UI glyphs, drawn like the dock icons: 24px grid, 1.5 stroke,
// square caps. One icon set for the carousel, dialog and lightbox controls.
type UiIconName = 'prev' | 'next' | 'close' | 'expand';

const PATHS: Record<UiIconName, string> = {
  prev: 'M14.5 5 7.5 12l7 7',
  next: 'M9.5 5l7 7-7 7',
  close: 'M6 6l12 12M18 6 6 18',
  expand: 'M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7',
};

export default function UiIcon({ name, size = 16 }: { name: UiIconName; size?: number }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="square"
      strokeLinejoin="miter"
      style={{ width: size, height: size, display: 'block' }}
    >
      <path d={PATHS[name]} />
    </svg>
  );
}
