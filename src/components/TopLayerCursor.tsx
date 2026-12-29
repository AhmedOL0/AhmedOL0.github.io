import { useEffect, useRef } from 'react';
import { forgetPointer, lastPointerPosition, rememberPointer } from '../lib/pointer';

const RING = 36;
const GROW = 2.1;

export default function TopLayerCursor() {
  const ringRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!window.matchMedia('(pointer:fine)').matches) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ring = ringRef.current;
    const dot = dotRef.current;
    if (!ring || !dot) return;

    let size = RING;
    let grown = false;
    let shown = false;

    const place = (x: number, y: number) => {
      const off = size / 2;
      ring.style.transform = `translate(${(x - off).toFixed(1)}px,${(y - off).toFixed(1)}px)`;
      dot.style.transform = `translate(${(x - 3).toFixed(1)}px,${(y - 3).toFixed(1)}px)`;
    };

    const show = (x: number, y: number) => {
      if (!shown) {
        shown = true;
        ring.style.opacity = '1';
        dot.style.opacity = '1';
      }
      place(x, y);
    };

    const setGrown = (target: Element | null) => {
      const interactive = !!target?.closest?.('a,button,summary,[role="button"]');
      if (interactive === grown) return;
      grown = interactive;
      size = grown ? RING * GROW : RING;
      ring.style.width = `${size}px`;
      ring.style.height = `${size}px`;
    };

    const onMove = (event: MouseEvent) => {
      rememberPointer(event.clientX, event.clientY);
      setGrown(event.target as Element | null);
      show(event.clientX, event.clientY);
    };

    const onLeave = () => {
      forgetPointer();
      ring.style.opacity = '0';
      dot.style.opacity = '0';
      shown = false;
    };

    const seeded = lastPointerPosition();
    if (seeded) show(seeded.x, seeded.y);

    document.addEventListener('mousemove', onMove, { passive: true });
    document.documentElement.addEventListener('mouseleave', onLeave);
    return () => {
      document.removeEventListener('mousemove', onMove);
      document.documentElement.removeEventListener('mouseleave', onLeave);
    };
  }, []);

  return (
    <>
      <div ref={ringRef} className="dialog-cursor-ring" aria-hidden="true" />
      <div ref={dotRef} className="dialog-cursor-dot" aria-hidden="true" />
    </>
  );
}
