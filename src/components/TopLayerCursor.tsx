import { useEffect, useRef } from 'react';
import { forgetPointer, lastPointerPosition, rememberPointer } from '../lib/pointer';

const RING = 36;
const FOLLOW = 0.32;
const GROW = 2.1;
const IDLE_MS = 800;

export default function TopLayerCursor() {
  const ringRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!window.matchMedia('(pointer:fine)').matches) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ring = ringRef.current;
    const dot = dotRef.current;
    if (!ring || !dot) return;

    const seeded = lastPointerPosition();
    let mx = seeded?.x ?? -100;
    let my = seeded?.y ?? -100;
    let rx = mx, ry = my, dx = mx, dy = my;
    let size = RING;
    let grown = false;
    let shown = false;
    let hasPointer = seeded !== null;
    let raf = 0;
    let lastMove = 0;

    const place = () => {
      const off = size / 2;
      ring.style.transform = `translate(${(rx - off).toFixed(1)}px,${(ry - off).toFixed(1)}px)`;
      dot.style.transform = `translate(${(dx - 3).toFixed(1)}px,${(dy - 3).toFixed(1)}px)`;
    };

    const show = () => {
      if (shown) return;
      shown = true;
      place();
      ring.style.opacity = '1';
      dot.style.opacity = '1';
    };

    const frame = () => {
      rx += (mx - rx) * FOLLOW;
      ry += (my - ry) * FOLLOW;
      dx += (mx - dx) * 0.65;
      dy += (my - dy) * 0.65;
      place();
      if (performance.now() - lastMove < IDLE_MS) raf = requestAnimationFrame(frame);
      else raf = 0;
    };

    function wake() {
      lastMove = performance.now();
      if (!raf) raf = requestAnimationFrame(frame);
    }

    const setGrown = (target: Element | null) => {
      const interactive = !!target?.closest?.('a,button,summary,[role="button"]');
      if (interactive === grown) return;
      grown = interactive;
      size = grown ? RING * GROW : RING;
      ring.style.width = `${size}px`;
      ring.style.height = `${size}px`;
      place();
    };

    const onMove = (event: MouseEvent) => {
      rememberPointer(event.clientX, event.clientY);
      if (!hasPointer) {
        hasPointer = true;
        rx = dx = event.clientX;
        ry = dy = event.clientY;
      }
      mx = event.clientX;
      my = event.clientY;
      setGrown(event.target as Element | null);
      show();
      wake();
    };

    const onLeave = () => {
      forgetPointer();
      hasPointer = false;
      cancelAnimationFrame(raf);
      raf = 0;
      ring.style.opacity = '0';
      dot.style.opacity = '0';
      shown = false;
    };

    if (seeded) show();

    document.addEventListener('mousemove', onMove, { passive: true });
    document.documentElement.addEventListener('mouseleave', onLeave);

    return () => {
      cancelAnimationFrame(raf);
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
